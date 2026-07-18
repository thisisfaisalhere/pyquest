import { useRef } from 'react'
import { CodeAssembly } from './CodeAssembly'
import { HybridInsert } from './HybridInsert'
import { PythonEditor, type PythonEditorHandle } from './PythonEditor'
import type { ExperienceEvent, LessonBeat, MissionProgress } from '../types'

interface LessonEditorSurfaceProps {
  beat: LessonBeat
  code: string
  progress: MissionProgress
  isRunning: boolean
  isComplete: boolean
  onDispatch: React.Dispatch<ExperienceEvent>
}

export function LessonEditorSurface({
  beat,
  code,
  progress,
  isRunning,
  isComplete,
  onDispatch,
}: LessonEditorSurfaceProps) {
  const editorRef = useRef<PythonEditorHandle>(null)
  const disabled = isRunning || isComplete
  const updateCode = (nextCode: string) =>
    onDispatch({ type: 'UPDATE_CODE', code: nextCode })

  return (
    <div className={`code-area ${isRunning ? 'is-running' : ''}`}>
      {beat.inputMode === 'assemble' && beat.assembly ? (
        <CodeAssembly
          schema={beat.assembly}
          placements={progress.placements}
          onPlace={(slotId, pieceId) =>
            onDispatch({ type: 'PLACE_PIECE', slotId, pieceId })
          }
          onRemove={(slotId) => onDispatch({ type: 'REMOVE_PIECE', slotId })}
          disabled={disabled}
        />
      ) : beat.inputMode === 'hybrid' && beat.hybrid ? (
        <HybridInsert
          instruction={beat.hybrid.instruction}
          piece={beat.hybrid.piece}
          disabled={disabled}
          onInsert={() =>
            editorRef.current?.insertAfter(
              beat.hybrid!.insertAfter,
              beat.hybrid!.piece.source,
            )
          }
        >
          <PythonEditor
            ref={editorRef}
            value={code}
            onChange={updateCode}
            readOnly={disabled}
          />
        </HybridInsert>
      ) : (
        <div className="editor-shell">
          <PythonEditor
            ref={editorRef}
            value={code}
            onChange={updateCode}
            readOnly={disabled}
          />
        </div>
      )}
    </div>
  )
}
