import { useState, useEffect, useRef } from 'react'
import { io } from 'socket.io-client'
import { playSound } from '../utils/sounds'
import './OnlineGame.css'

const OnlineGame = ({ onBack }) => {
  const [socket, setSocket] = useState(null)
  const [nickname, setNickname] = useState('')
  const [isConnected, setIsConnected] = useState(false)
  const [gameState, setGameState] = useState('lobby') // lobby, waiting, playing, finished
  const [board, setBoard] = useState(Array(9).fill(null))
  const [currentPlayer, setCurrentPlayer] = useState('X')
  const [playerSymbol, setPlayerSymbol] = useState(null)
  const [opponent, setOpponent] = useState('')
  const [winner, setWinner] = useState(null)
  const [error, setError] = useState('')
  const socketRef = useRef(null)

  useEffect(() => {
    const newSocket = io('http://localhost:3001')
    setSocket(newSocket)
    socketRef.current = newSocket

    newSocket.on('connect', () => {
      setIsConnected(true)
    })

    newSocket.on('disconnect', () => {
      setIsConnected(false)
    })

    newSocket.on('nicknameAccepted', ({ symbol }) => {
      setPlayerSymbol(symbol)
      setGameState('waiting')
      playSound('select')
    })

    newSocket.on('nicknameRejected', ({ message }) => {
      setError(message)
      playSound('error')
    })

    newSocket.on('gameStart', ({ opponent: opponentName, board: gameBoard, currentPlayer: current }) => {
      setOpponent(opponentName)
      setBoard(gameBoard)
      setCurrentPlayer(current)
      setGameState('playing')
      setError('')
      playSound('start')
    })

    newSocket.on('gameUpdate', ({ board: gameBoard, currentPlayer: current }) => {
      setBoard(gameBoard)
      setCurrentPlayer(current)
      playSound('move')
    })

    newSocket.on('gameEnd', ({ winner: gameWinner, board: finalBoard }) => {
      setBoard(finalBoard)
      setWinner(gameWinner)
      setGameState('finished')
      
      if (gameWinner === 'draw') {
        playSound('draw')
      } else if (gameWinner === playerSymbol) {
        playSound('win')
      } else {
        playSound('lose')
      }
    })

    newSocket.on('opponentLeft', () => {
      setError('Opponent left the game')
      setGameState('lobby')
      playSound('error')
    })

    return () => {
      newSocket.close()
    }
  }, [playerSymbol])

  const handleJoinGame = (e) => {
    e.preventDefault()
    if (!nickname.trim()) {
      setError('Please enter a nickname')
      return
    }
    
    if (nickname.length > 15) {
      setError('Nickname must be 15 characters or less')
      return
    }

    setError('')
    socket.emit('joinGame', { nickname: nickname.trim() })
    playSound('click')
  }

  const handleCellClick = (index) => {
    if (board[index] || currentPlayer !== playerSymbol || gameState !== 'playing') {
      return
    }

    socket.emit('makeMove', { index })
  }

  const handlePlayAgain = () => {
    setGameState('waiting')
    setBoard(Array(9).fill(null))
    setWinner(null)
    setCurrentPlayer('X')
    socket.emit('playAgain')
    playSound('click')
  }

  const handleLeaveGame = () => {
    socket.emit('leaveGame')
    setGameState('lobby')
    setNickname('')
    setPlayerSymbol(null)
    setOpponent('')
    setError('')
    playSound('click')
  }

  if (!isConnected) {
    return (
      <div className="online-game">
        <div className="connection-status">
          <div className="spinner"></div>
          <p>Connecting to server...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="online-game">
      <div className="online-header">
        <button className="back-button" onClick={onBack}>
          ← Back to Menu
        </button>
        <h2 className="online-title">🌐 Online Match</h2>
      </div>

      {gameState === 'lobby' && (
        <div className="lobby">
          <div className="join-form">
            <h3>Join Online Game</h3>
            <form onSubmit={handleJoinGame}>
              <input
                type="text"
                placeholder="Enter your nickname"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                maxLength={15}
                className="nickname-input"
              />
              <button type="submit" className="join-button">
                Find Opponent
              </button>
            </form>
            {error && <p className="error-message">{error}</p>}
          </div>
        </div>
      )}

      {gameState === 'waiting' && (
        <div className="waiting">
          <div className="waiting-content">
            <div className="spinner"></div>
            <h3>Looking for opponent...</h3>
            <p>You are <strong>{playerSymbol}</strong></p>
            <button className="cancel-button" onClick={handleLeaveGame}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {(gameState === 'playing' || gameState === 'finished') && (
        <div className="game-area">
          <div className="game-info">
            <div className="players">
              <div className={`player ${playerSymbol === 'X' ? 'active' : ''}`}>
                <span className="player-name">You ({playerSymbol})</span>
              </div>
              <div className="vs">VS</div>
              <div className={`player ${playerSymbol === 'O' ? 'active' : ''}`}>
                <span className="player-name">{opponent} ({playerSymbol === 'X' ? 'O' : 'X'})</span>
              </div>
            </div>
            
            {gameState === 'playing' && (
              <p className="turn-indicator">
                {currentPlayer === playerSymbol ? 'Your turn' : `${opponent}'s turn`}
              </p>
            )}
          </div>

          <div className="board-wrapper">
            <div className={`board ${gameState === 'finished' ? 'game-over' : ''}`}>
              {board.map((cell, index) => (
                <button
                  key={index}
                  className={`cell ${cell ? 'filled' : ''} ${cell === 'X' ? 'x' : cell === 'O' ? 'o' : ''}`}
                  onClick={() => handleCellClick(index)}
                  disabled={gameState === 'finished' || currentPlayer !== playerSymbol}
                >
                  <span className="cell-content">{cell}</span>
                </button>
              ))}
            </div>

            {gameState === 'finished' && (
              <div className="game-result">
                <div className="result-content">
                  <h3 className="result-title">
                    {winner === 'draw' ? '🤝 It\'s a Draw!' : 
                     winner === playerSymbol ? '🎉 You Won!' : 
                     `😔 ${opponent} Won!`}
                  </h3>
                  <div className="result-actions">
                    <button className="play-again-btn" onClick={handlePlayAgain}>
                      Play Again
                    </button>
                    <button className="leave-btn" onClick={handleLeaveGame}>
                      Leave Game
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default OnlineGame