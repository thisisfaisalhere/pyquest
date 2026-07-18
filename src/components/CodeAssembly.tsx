import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { useState } from 'react'
import { pieces, slots, sourceFromPlacements } from '../mission'
import type { CodePiece, DropSlot } from '../types'

interface CodeAssemblyProps {
  placements: Record<string, string>
  onPlace: (slotId: string, pieceId: string) => void
  onRemove: (slotId: string) => void
  disabled?: boolean
}

export function CodeAssembly({
  placements,
  onPlace,
  onRemove,
  disabled = false,
}: CodeAssemblyProps) {
  const [selectedPiece, setSelectedPiece] = useState<string | null>(null)
  const [activePiece, setActivePiece] = useState<string | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  )
  const placedPieceIds = new Set(Object.values(placements))

  function place(slotId: string, pieceId: string) {
    const slot = slots.find((item) => item.id === slotId)
    const piece = pieces.find((item) => item.id === pieceId)
    if (!slot || !piece || slot.accepts !== piece.kind) return
    onPlace(slotId, pieceId)
    setSelectedPiece(null)
  }

  function handleDragEnd(event: DragEndEvent) {
    setActivePiece(null)
    if (event.over) place(String(event.over.id), String(event.active.id))
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={(event) => setActivePiece(String(event.active.id))}
      onDragCancel={() => setActivePiece(null)}
      onDragEnd={handleDragEnd}
      accessibility={{
        screenReaderInstructions: {
          draggable:
            'Press space or enter to pick up a Python piece. Move to a compatible slot and press space or enter to place it. Press escape to cancel.',
        },
      }}
    >
      <div className="space-y-5">
        <div>
          <p className="mb-2 text-xs font-bold tracking-[0.18em] text-muted uppercase">
            Build your Python line
          </p>
          <div className="grid grid-cols-[1.5fr_.65fr_1fr] gap-2">
            {slots.map((slot) => (
              <AssemblySlot
                key={slot.id}
                slot={slot}
                pieceId={placements[slot.id]}
                selectedPiece={selectedPiece}
                disabled={disabled}
                onPlace={place}
                onRemove={onRemove}
              />
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-bold tracking-[0.18em] text-muted uppercase">
            Python pieces
          </p>
          <div className="flex min-h-14 flex-wrap gap-2">
            {pieces
              .filter((piece) => !placedPieceIds.has(piece.id))
              .map((piece) => (
                <DraggablePiece
                  key={piece.id}
                  piece={piece}
                  selected={selectedPiece === piece.id}
                  disabled={disabled}
                  onSelect={() =>
                    setSelectedPiece((current) =>
                      current === piece.id ? null : piece.id,
                    )
                  }
                />
              ))}
            {placedPieceIds.size === pieces.length && (
              <span className="flex items-center gap-2 text-sm text-success">
                <span aria-hidden="true">✓</span> Line assembled
              </span>
            )}
          </div>
        </div>

        <div className="code-preview" aria-label="Generated Python code">
          <span className="mr-3 select-none text-[#657196]">1</span>
          <code>
            {sourceFromPlacements(placements) || '# Your code appears here'}
          </code>
        </div>
      </div>

      <DragOverlay>
        {activePiece ? (
          <span className="code-piece is-dragging">
            {pieces.find((piece) => piece.id === activePiece)?.source}
          </span>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

function DraggablePiece({
  piece,
  selected,
  disabled,
  onSelect,
}: {
  piece: CodePiece
  selected: boolean
  disabled: boolean
  onSelect: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: piece.id, disabled })
  return (
    <button
      ref={setNodeRef}
      type="button"
      className={`code-piece ${selected ? 'is-selected' : ''} ${isDragging ? 'opacity-30' : ''}`}
      style={
        transform
          ? {
              transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
            }
          : undefined
      }
      onClick={onSelect}
      aria-label={`${piece.accessibleLabel}. Click to select or drag to its slot.`}
      {...listeners}
      {...attributes}
    >
      {piece.source}
    </button>
  )
}

function AssemblySlot({
  slot,
  pieceId,
  selectedPiece,
  disabled,
  onPlace,
  onRemove,
}: {
  slot: DropSlot
  pieceId?: string
  selectedPiece: string | null
  disabled: boolean
  onPlace: (slotId: string, pieceId: string) => void
  onRemove: (slotId: string) => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: slot.id, disabled })
  const piece = pieces.find((item) => item.id === pieceId)
  const compatibleSelected = pieces.find(
    (item) => item.id === selectedPiece && item.kind === slot.accepts,
  )

  return (
    <button
      ref={setNodeRef}
      type="button"
      className={`assembly-slot ${isOver ? 'is-over' : ''} ${piece ? 'is-filled' : ''}`}
      onClick={() => {
        if (piece) onRemove(slot.id)
        else if (compatibleSelected) onPlace(slot.id, compatibleSelected.id)
      }}
      disabled={disabled || (!piece && !compatibleSelected)}
      aria-label={
        piece
          ? `${slot.label} slot contains ${piece.accessibleLabel}. Click to remove.`
          : `${slot.label} slot, accepts ${slot.accepts}`
      }
    >
      <span className="slot-label">{slot.label}</span>
      <code>{piece?.source ?? 'drop here'}</code>
    </button>
  )
}
