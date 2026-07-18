import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { minimalSetup } from 'codemirror'
import { bracketMatching } from '@codemirror/language'
import { python } from '@codemirror/lang-python'
import { EditorState } from '@codemirror/state'
import { EditorView, highlightActiveLine, lineNumbers } from '@codemirror/view'
import { replaceBetweenSource } from './editorSource'

export interface PythonEditorHandle {
  insertAfter: (marker: string, text: string) => void
  replaceBetween: (before: string, after: string, text: string) => void
  focus: () => void
}

interface PythonEditorProps {
  value: string
  onChange: (value: string) => void
  readOnly?: boolean
  label?: string
}

export const PythonEditor = forwardRef<PythonEditorHandle, PythonEditorProps>(
  function PythonEditor(
    { value, onChange, readOnly = false, label = 'Python code editor' },
    ref,
  ) {
    const hostRef = useRef<HTMLDivElement>(null)
    const viewRef = useRef<EditorView | null>(null)
    const onChangeRef = useRef(onChange)
    const initialValueRef = useRef(value)
    onChangeRef.current = onChange
    initialValueRef.current = value

    useEffect(() => {
      if (!hostRef.current) return

      const state = EditorState.create({
        doc: initialValueRef.current,
        extensions: [
          minimalSetup,
          lineNumbers(),
          bracketMatching(),
          highlightActiveLine(),
          python(),
          EditorState.readOnly.of(readOnly),
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({
            'aria-label': label,
            spellcheck: 'false',
          }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged)
              onChangeRef.current(update.state.doc.toString())
          }),
          EditorView.theme({
            '&': {
              backgroundColor: 'transparent',
              color: '#f4f5ff',
              fontSize: '16px',
              height: '100%',
            },
            '.cm-content': {
              fontFamily: '"JetBrains Mono Variable", monospace',
              padding: '20px 8px',
              caretColor: '#4edce7',
            },
            '.cm-gutters': {
              backgroundColor: 'transparent',
              color: '#657196',
              border: 'none',
              paddingLeft: '8px',
            },
            '.cm-activeLine, .cm-activeLineGutter': {
              backgroundColor: 'rgba(78, 220, 231, 0.07)',
            },
            '.cm-cursor': { borderLeftColor: '#4edce7' },
            '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': {
              backgroundColor: 'rgba(139, 124, 255, 0.28) !important',
            },
            '&.cm-focused': { outline: 'none' },
          }),
        ],
      })

      viewRef.current = new EditorView({ state, parent: hostRef.current })
      return () => {
        viewRef.current?.destroy()
        viewRef.current = null
      }
    }, [label, readOnly])

    useEffect(() => {
      const view = viewRef.current
      if (!view || view.state.doc.toString() === value) return
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: value },
      })
    }, [value])

    useImperativeHandle(ref, () => ({
      insertAfter(marker: string, text: string) {
        const view = viewRef.current
        if (!view) return
        const source = view.state.doc.toString()
        const markerIndex = source.lastIndexOf(marker)
        const from =
          markerIndex >= 0
            ? markerIndex + marker.length
            : view.state.selection.main.head
        view.dispatch({
          changes: { from, insert: text },
          selection: { anchor: from + text.length },
          scrollIntoView: true,
        })
        view.focus()
      },
      replaceBetween(before: string, after: string, text: string) {
        const view = viewRef.current
        if (!view) return
        const source = view.state.doc.toString()
        const replacement = replaceBetweenSource(
          source,
          before,
          after,
          text,
          view.state.selection.main.head,
        )
        view.dispatch({
          changes: {
            from: replacement.from,
            to: replacement.to,
            insert: replacement.text,
          },
          selection: { anchor: replacement.from + replacement.text.length },
          scrollIntoView: true,
        })
        view.focus()
      },
      focus() {
        viewRef.current?.focus()
      },
    }))

    return <div ref={hostRef} className="min-h-64 h-full" />
  },
)
