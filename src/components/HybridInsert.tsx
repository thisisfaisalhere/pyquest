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

interface HybridInsertProps {
  children: ReactNode
  onInsert: () => void
  disabled?: boolean
}

export function HybridInsert({
  children,
  onInsert,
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
        <p className="text-sm text-muted">
          Drag this into <code>print()</code>, or type it yourself.
        </p>
        <HybridPiece onInsert={onInsert} disabled={disabled} />
      </div>
      <EditorDropZone>{children}</EditorDropZone>
    </DndContext>
  )
}

function HybridPiece({
  onInsert,
  disabled,
}: {
  onInsert: () => void
  disabled: boolean
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: 'hybrid-destination', disabled })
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
      aria-label="Insert destination into the print parentheses"
      {...listeners}
      {...attributes}
    >
      destination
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
