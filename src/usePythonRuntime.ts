import { useCallback, useEffect, useRef, useState } from 'react'
import type {
  RunResult,
  RuntimeError,
  RuntimeErrorKind,
  RuntimeStatus,
} from './types'

interface WorkerMessage {
  type: 'ready' | 'result' | 'runtimeError'
  requestId?: string
  stdout?: string[]
  stderr?: string[]
  globals?: Record<string, unknown>
  error?: string
}

interface PendingRun {
  id: string
  resolve: (result: RunResult) => void
  timer: number
}

export function usePythonRuntime() {
  const workerRef = useRef<Worker | null>(null)
  const pendingRef = useRef<PendingRun | null>(null)
  const [status, setStatus] = useState<RuntimeStatus>('idle')
  const [loadError, setLoadError] = useState('')

  const destroyWorker = useCallback(() => {
    workerRef.current?.terminate()
    workerRef.current = null
  }, [])

  const initialize = useCallback(() => {
    destroyWorker()
    setStatus('loading')
    setLoadError('')

    const worker = new Worker(new URL('./python.worker.ts', import.meta.url), {
      type: 'module',
    })
    workerRef.current = worker

    worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
      const message = event.data
      if (message.type === 'ready') {
        setStatus('ready')
        return
      }

      if (message.type === 'runtimeError' && !message.requestId) {
        setStatus('failed')
        setLoadError(message.error ?? 'Unable to prepare Python')
        return
      }

      const pending = pendingRef.current
      if (!pending || message.requestId !== pending.id) return

      window.clearTimeout(pending.timer)
      pendingRef.current = null
      setStatus('ready')
      pending.resolve({
        stdout: message.stdout ?? [],
        stderr: message.stderr ?? [],
        globals: message.globals ?? {},
        error: message.error ? normalizeError(message.error) : undefined,
      })
    }

    worker.onerror = () => {
      setStatus('failed')
      setLoadError('Unable to prepare the navigation console')
    }
    worker.postMessage({ type: 'initialize' })
  }, [destroyWorker])

  const run = useCallback(
    (code: string, requestedGlobals: string[]): Promise<RunResult> => {
      if (!workerRef.current || status !== 'ready') {
        return Promise.resolve({
          stdout: [],
          stderr: [],
          globals: {},
          error: {
            kind: 'initialization',
            message: 'Python is not ready',
            detail: loadError,
          },
        })
      }

      const id = crypto.randomUUID()
      setStatus('running')

      return new Promise((resolve) => {
        const timer = window.setTimeout(() => {
          if (pendingRef.current?.id !== id) return
          pendingRef.current = null
          destroyWorker()
          setStatus('idle')
          resolve({
            stdout: [],
            stderr: [],
            globals: {},
            error: {
              kind: 'timeout',
              message: 'Execution timed out',
              detail: 'The program ran for more than three seconds.',
            },
          })
          initialize()
        }, 3000)

        pendingRef.current = { id, resolve, timer }
        workerRef.current?.postMessage({
          type: 'run',
          requestId: id,
          code,
          requestedGlobals,
        })
      })
    },
    [destroyWorker, initialize, loadError, status],
  )

  useEffect(
    () => () => {
      if (pendingRef.current) window.clearTimeout(pendingRef.current.timer)
      destroyWorker()
    },
    [destroyWorker],
  )

  return { status, loadError, initialize, run }
}

function normalizeError(detail: string): RuntimeError {
  let kind: RuntimeErrorKind = 'unknown'
  if (detail.includes('SyntaxError')) kind = 'syntax'
  else if (detail.includes('NameError')) kind = 'name'
  else if (detail.includes('TypeError')) kind = 'type'
  else if (detail.includes('input() is not supported'))
    kind = 'unsupported-input'

  return {
    kind,
    message: detail.split('\n').at(-1) ?? 'Python error',
    detail,
  }
}
