/// <reference lib="webworker" />

import { loadPyodide, version, type PyodideInterface } from 'pyodide'

type IncomingMessage =
  | { type: 'initialize' }
  | {
      type: 'run'
      requestId: string
      code: string
      requestedGlobals: string[]
    }
  | { type: 'dispose' }

let runtime: PyodideInterface | null = null
let stdout: string[] = []
let stderr: string[] = []

async function initialize(): Promise<void> {
  if (runtime) {
    self.postMessage({ type: 'ready' })
    return
  }

  runtime = await loadPyodide({
    indexURL: `https://cdn.jsdelivr.net/pyodide/v${version}/full/`,
    stdout: (line) => stdout.push(line),
    stderr: (line) => stderr.push(line),
    stdin: () => {
      throw new Error('input() is not supported in this mission')
    },
  })
  self.postMessage({ type: 'ready' })
}

self.onmessage = async (event: MessageEvent<IncomingMessage>) => {
  const message = event.data

  if (message.type === 'dispose') {
    self.close()
    return
  }

  if (message.type === 'initialize') {
    try {
      await initialize()
    } catch (error) {
      self.postMessage({
        type: 'runtimeError',
        error: error instanceof Error ? error.message : String(error),
      })
    }
    return
  }

  if (!runtime) {
    self.postMessage({
      type: 'runtimeError',
      requestId: message.requestId,
      error: 'Python runtime is not initialized',
    })
    return
  }

  stdout = []
  stderr = []
  const globals = runtime.globals.get('dict')()

  try {
    await runtime.runPythonAsync(message.code, { globals })
    const selected: Record<string, unknown> = {}

    for (const name of message.requestedGlobals) {
      if (!globals.has(name)) continue
      const value = globals.get(name)
      try {
        selected[name] =
          value && typeof value === 'object' && 'toJs' in value
            ? value.toJs()
            : value
      } finally {
        if (value && typeof value === 'object' && 'destroy' in value) {
          value.destroy()
        }
      }
    }

    self.postMessage({
      type: 'result',
      requestId: message.requestId,
      stdout,
      stderr,
      globals: selected,
    })
  } catch (error) {
    self.postMessage({
      type: 'result',
      requestId: message.requestId,
      stdout,
      stderr,
      globals: {},
      error: error instanceof Error ? error.message : String(error),
    })
  } finally {
    globals.destroy()
  }
}

export {}
