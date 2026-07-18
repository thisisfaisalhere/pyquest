import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import type { ReactNode } from 'react'
import type { CodePiece } from '../types'

interface HybridInsertProps {
  children: ReactNode
  onInsert: () => void
  instruction: string
  piece: CodePiece
  disabled?: boolean
}

export function HybridInsert({
  children,
  onInsert,
  instruction,
  piece,
  disabled = false,
}: HybridInsertProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  )

  function handleDragEnd(event: DragEndEvent) {
    if (event.over?.id === 'hybrid-editor') onInsert()
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">{instruction}</p>
        <HybridPiece piece={piece} onInsert={onInsert} disabled={disabled} />
      </div>
      <EditorDropZone>{children}</EditorDropZone>
    </DndContext>
  )
}

function HybridPiece({
  piece,
  onInsert,
  disabled,
}: {
  piece: CodePiece
  onInsert: () => void
  disabled: boolean
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: piece.id, disabled })
  return (
    <button
      ref={setNodeRef}
      type="button"
      className={`code-piece ${isDragging ? 'opacity-30' : ''}`}
      style={
        transform
          ? {
              transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
            }
          : undefined
      }
      onClick={onInsert}
      aria-label={`Insert ${piece.accessibleLabel} into the editor`}
      {...listeners}
      {...attributes}
    >
      {piece.source}
    </button>
  )
}

function EditorDropZone({ children }: { children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'hybrid-editor' })
  return (
    <div
      ref={setNodeRef}
      className={`editor-shell ${isOver ? 'is-drop-target' : ''}`}
    >
      {children}
    </div>
  )
}
