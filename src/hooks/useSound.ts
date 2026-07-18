export type SoundEffect = 'soft' | 'success' | 'error'

export function useSound(enabled: boolean) {
  return (type: SoundEffect) => {
    if (!enabled) return
    const AudioContextClass =
      window.AudioContext ??
      (
        window as typeof window & {
          webkitAudioContext?: typeof AudioContext
        }
      ).webkitAudioContext
    if (!AudioContextClass) return

    const context = new AudioContextClass()
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = type === 'error' ? 'triangle' : 'sine'
    oscillator.frequency.value =
      type === 'success' ? 660 : type === 'error' ? 180 : 420
    gain.gain.setValueAtTime(0.0001, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.08, context.currentTime + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.18)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start()
    oscillator.stop(context.currentTime + 0.2)
    oscillator.addEventListener('ended', () => void context.close())
  }
}
