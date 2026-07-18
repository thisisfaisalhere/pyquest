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
import { useEffect, useMemo, type ReactNode } from 'react'
import type { CodePiece } from '../types'
import { shuffleCodePieces } from './codePieceOrder'

interface HybridInsertProps {
  children: ReactNode
  onInsert: (piece: CodePiece) => void
  instruction: string
  pieces: CodePiece[]
  pieceOrder?: string[]
  onPieceOrder: (pieceIds: string[]) => void
  disabled?: boolean
}

export function HybridInsert({
  children,
  onInsert,
  instruction,
  pieces,
  pieceOrder,
  onPieceOrder,
  disabled = false,
}: HybridInsertProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  )

  const orderedPieces = useMemo(() => {
    const saved = pieceOrder
      ?.map((id) => pieces.find((piece) => piece.id === id))
      .filter((piece): piece is CodePiece => !!piece)
    return saved?.length === pieces.length ? saved : shuffleCodePieces(pieces)
  }, [pieceOrder, pieces])

  useEffect(() => {
    if (!pieceOrder) onPieceOrder(orderedPieces.map((piece) => piece.id))
  }, [onPieceOrder, orderedPieces, pieceOrder])

  function handleDragEnd(event: DragEndEvent) {
    const piece = pieces.find((item) => item.id === event.active.id)
    if (event.over?.id === 'hybrid-editor' && piece) onInsert(piece)
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">{instruction}</p>
        <div className="flex flex-wrap gap-2">
          {orderedPieces.map((piece) => (
            <HybridPiece
              key={piece.id}
              piece={piece}
              onInsert={() => onInsert(piece)}
              disabled={disabled}
            />
          ))}
        </div>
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
