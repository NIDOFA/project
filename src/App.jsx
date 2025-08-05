import { useState, useEffect } from 'react'
import GameModes from './components/GameModes'
import GameBoard from './components/GameBoard'
import OnlineGame from './components/OnlineGame'
import { playSound } from './utils/sounds'
import './App.css'

function App() {
  const [gameMode, setGameMode] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [gameState, setGameState] = useState({
    currentPlayer: 'X',
    gameOver: false,
    isAIThinking: false,
    onlineState: 'lobby',
    opponent: '',
    playerSymbol: 'X'
  })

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
    setGameState({
      currentPlayer: 'X',
      gameOver: false,
      isAIThinking: false,
      onlineState: 'lobby',
      opponent: '',
      playerSymbol: 'X'
    })
  }

  const updateGameState = (newState) => {
    setGameState(prev => ({ ...prev, ...newState }))
  }

  const renderGameStatus = () => {
    if (gameMode === 'online') {
      return (
        <>
          <div className="game-mode-title">🌐 Online Match</div>
          {gameState.onlineState === 'playing' && !gameState.gameOver && (
            <div className="current-turn">
              {gameState.currentPlayer === gameState.playerSymbol ? 'Your turn' : `${gameState.opponent}'s turn`}
            </div>
          )}
        </>
      )
    } else {
      return (
        <>
          <div className="game-mode-title">
            {gameMode === 'bot' ? '🤖 vs AI Bot' : '👥 Local Match'}
          </div>
          {!gameState.gameOver && (
            <div className="current-turn">
              {gameState.isAIThinking ? '🤖 AI is thinking...' : `Player ${gameState.currentPlayer}'s turn`}
            </div>
          )}
        </>
      )
    }
  }

  return (
    <div className="app">
      <div className="container">
        {!isPlaying ? (
          <>
            <header className="header">
              <h1 className="title">
                <span className="title-icon">⚡</span>
                Tic Tac Toe
                <span className="title-icon">⚡</span>
              </h1>
              <p className="subtitle">Challenge yourself or play with friends</p>
            </header>
            <GameModes onModeSelect={handleModeSelect} />
          </>
        ) : (
          <>
            <header className="header game-active-header">
              <button className="back-button" onClick={handleBackToMenu}>
                ← Back to Menu
              </button>
              <div className="title-section">
                <h1 className="title">
                  <span className="title-icon">⚡</span>
                  Tic Tac Toe
                  <span className="title-icon">⚡</span>
                </h1>
                <p className="subtitle">Challenge yourself or play with friends</p>
              </div>
              <div className="game-status">
                {renderGameStatus()}
              </div>
            </header>
            {gameMode === 'online' ? (
              <OnlineGame onBack={handleBackToMenu} updateGameState={updateGameState} />
            ) : (
              <GameBoard
                mode={gameMode}
                onBack={handleBackToMenu}
                updateGameState={updateGameState}
              />
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default App