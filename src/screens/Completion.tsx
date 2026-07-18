import { Brand, SoundButton } from '../components/ExperienceChrome'
import type { MissionDefinition } from '../types'

interface CompletionProps {
  mission: MissionDefinition
  code: string
  soundEnabled: boolean
  onToggleSound: () => void
  onReplay: () => void
  onMap: () => void
  onHome: () => void
}

export function Completion({
  mission,
  code,
  soundEnabled,
  onToggleSound,
  onReplay,
  onMap,
  onHome,
}: CompletionProps) {
  return (
    <div className="mx-auto flex min-h-svh max-w-[1100px] flex-col px-5 sm:px-8">
      <header className="flex h-20 items-center justify-between">
        <Brand />
        <SoundButton enabled={soundEnabled} onClick={onToggleSound} />
      </header>
      <section className="grid flex-1 items-center gap-8 py-8 lg:grid-cols-2">
        <div>
          <span className="eyebrow text-success">
            {mission.completion.eyebrow}
          </span>
          <h1 className="mt-4 font-display text-5xl leading-tight font-semibold tracking-tight">
            {mission.completion.headline}
          </h1>
          <p className="mt-5 text-lg leading-8 text-muted">
            {mission.completion.supporting}
          </p>
          <ul className="mt-7 space-y-3">
            {mission.completion.recaps.map((item) => (
              <li key={item} className="recap-item">
                <span aria-hidden="true">✓</span>
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button type="button" className="primary-button" onClick={onMap}>
              Return to map <span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              className="secondary-button"
              onClick={onReplay}
            >
              Replay mission <span aria-hidden="true">↻</span>
            </button>
          </div>
          <button type="button" className="hint-button mt-4" onClick={onHome}>
            Return to start
          </button>
        </div>

        <div className="glass-panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
            <span className="text-xs font-bold tracking-[.16em] text-muted uppercase">
              {mission.completion.codeLabel}
            </span>
            <span className="rounded-full bg-success/10 px-3 py-1 text-xs font-bold text-success">
              COMPLETE
            </span>
          </div>
          <pre className="overflow-auto p-6 font-mono text-sm leading-7 text-[#dce5ff]">
            <code>{code.trim()}</code>
          </pre>
        </div>
      </section>
      <footer className="py-6 text-center text-sm text-muted">
        {mission.completion.footer}
      </footer>
    </div>
  )
}
