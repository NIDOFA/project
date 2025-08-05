import { useState, useEffect } from 'react'
import GameModes from './components/GameModes'
import GameBoard from './components/GameBoard'
import OnlineGame from './components/OnlineGame'
import { playSound } from './utils/sounds'
import './App.css'

function App() {
  const [gameMode, setGameMode] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    // Initialize sounds on first user interaction
    const initSounds = () => {
      document.removeEventListener('click', initSounds)
    }
    document.addEventListener('click', initSounds)
    
    return () => document.removeEventListener('click', initSounds)
  }, [])

  const handleModeSelect = (mode) => {
    playSound('click')
    setGameMode(mode)
    setIsPlaying(true)
  }

  const handleBackToMenu = () => {
    playSound('click')
    setGameMode(null)
    setIsPlaying(false)
  }

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1 className="title">
            <span className="title-icon">⚡</span>
            Tic Tac Toe
            <span className="title-icon">⚡</span>
          </h1>
          <p className="subtitle">Challenge yourself or play with friends</p>
        </header>

        {!isPlaying ? (
          <GameModes onModeSelect={handleModeSelect} />
        ) : gameMode === 'online' ? (
          <OnlineGame onBack={handleBackToMenu} />
        ) : (
          <GameBoard 
            mode={gameMode} 
            onBack={handleBackToMenu}
          />
        )}
      </div>
    </div>
  )
}

export default App