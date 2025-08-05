// Sound management system
const sounds = {
  click: { frequency: 800, duration: 100, type: 'square' },
  select: { frequency: 1000, duration: 150, type: 'sine' },
  move: { frequency: 600, duration: 120, type: 'triangle' },
  win: { 
    notes: [
      { frequency: 523, duration: 200 }, // C5
      { frequency: 659, duration: 200 }, // E5
      { frequency: 784, duration: 300 }  // G5
    ]
  },
  lose: {
    notes: [
      { frequency: 400, duration: 300 },
      { frequency: 300, duration: 400 }
    ]
  },
  draw: { frequency: 500, duration: 250, type: 'sawtooth' },
  start: { frequency: 880, duration: 200, type: 'sine' },
  error: { frequency: 300, duration: 200, type: 'square' }
}

let audioContext
let isAudioEnabled = false

const initAudio = () => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)()
    isAudioEnabled = true
  }
  return audioContext
}

const playTone = (frequency, duration, type = 'sine', delay = 0) => {
  if (!isAudioEnabled) return

  try {
    const ctx = initAudio()
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)

    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + delay)
    oscillator.type = type

    gainNode.gain.setValueAtTime(0, ctx.currentTime + delay)
    gainNode.gain.linearRampToValueAtTime(0.1, ctx.currentTime + delay + 0.01)
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration / 1000)

    oscillator.start(ctx.currentTime + delay)
    oscillator.stop(ctx.currentTime + delay + duration / 1000)
  } catch (error) {
    console.warn('Audio playback failed:', error)
  }
}

export const playSound = (soundName) => {
  const sound = sounds[soundName]
  if (!sound) return

  // Initialize audio context on first interaction
  if (!audioContext) {
    initAudio()
  }

  if (sound.notes) {
    // Play sequence of notes
    sound.notes.forEach((note, index) => {
      const delay = index * 0.15 // 150ms between notes
      playTone(note.frequency, note.duration, 'sine', delay)
    })
  } else {
    // Play single tone
    playTone(sound.frequency, sound.duration, sound.type)
  }
}

// Enable audio on user interaction
export const enableAudio = () => {
  isAudioEnabled = true
  initAudio()
}