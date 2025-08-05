import { useState, useEffect, useCallback } from 'react'
import { checkWinner, getAvailableMoves, makeAIMove } from '../utils/gameLogic'
import { playSound } from '../utils/sounds'
import './GameBoard.css'

const GameBoard = ({ mode, onBack }) => {
  const [board, setBoard] = useState(Array(9).fill(null))
  const [currentPlayer, setCurrentPlayer] = useState('X')
  const [winner, setWinner] = useState(null)
  const [gameOver, setGameOver] = useState(false)
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 })
  const [isAIThinking, setIsAIThinking] = useState(false)

  const handleCellClick = useCallback((index) => {
    if (board[index] || gameOver || (mode === 'bot' && currentPlayer === 'O') || isAIThinking) {
      return
    }

    playSound('move')
    const newBoard = [...board]
    newBoard[index] = currentPlayer
    setBoard(newBoard)

    const result = checkWinner(newBoard)
    if (result.winner) {
      setWinner(result.winner)
      setGameOver(true)
      playSound(result.winner === 'X' ? 'win' : 'lose')
      setScores(prev => ({
        ...prev,
        [result.winner]: prev[result.winner] + 1
      }))
    } else if (result.isDraw) {
      setWinner('draw')
      setGameOver(true)
      playSound('draw')
      setScores(prev => ({ ...prev, draws: prev.draws + 1 }))
    } else {
      setCurrentPlayer(currentPlayer === 'X' ? 'O' : 'X')
    }
  }, [board, currentPlayer, gameOver, mode, isAIThinking])

  useEffect(() => {
    if (mode === 'bot' && currentPlayer === 'O' && !gameOver && !isAIThinking) {
      setIsAIThinking(true)
      setTimeout(() => {
        const aiMove = makeAIMove(board)
        if (aiMove !== -1) {
          const newBoard = [...board]
          newBoard[aiMove] = 'O'
          setBoard(newBoard)
          
          const result = checkWinner(newBoard)
          if (result.winner) {
            setWinner(result.winner)
            setGameOver(true)
            playSound(result.winner === 'O' ? 'lose' : 'win')
            setScores(prev => ({
              ...prev,
              [result.winner]: prev[result.winner] + 1
            }))
          } else if (result.isDraw) {
            setWinner('draw')
            setGameOver(true)
            playSound('draw')
            setScores(prev => ({ ...prev, draws: prev.draws + 1 }))
          } else {
            setCurrentPlayer('X')
          }
        }
        setIsAIThinking(false)
      }, 800)
    }
  }, [board, currentPlayer, gameOver, mode, isAIThinking])

  const resetGame = () => {
    playSound('click')
    setBoard(Array(9).fill(null))
    setCurrentPlayer('X')
    setWinner(null)
    setGameOver(false)
    setIsAIThinking(false)
  }

  const resetScores = () => {
    playSound('click')
    setScores({ X: 0, O: 0, draws: 0 })
  }

  return (
    <div className="game-board-container">
      <div className="game-header">
        <button className="back-button" onClick={onBack}>
          ← Back to Menu
        </button>
        <div className="game-info">
          <h2 className="mode-title">
            {mode === 'bot' ? '🤖 vs AI Bot' : '👥 Local Match'}
          </h2>
          {!gameOver && (
            <p className="current-player">
              {isAIThinking ? '🤖 AI is thinking...' : `Player ${currentPlayer}'s turn`}
            </p>
          )}
        </div>
      </div>

      <div className="scores">
        <div className="score-item">
          <span className="score-label">Player X</span>
          <span className="score-value">{scores.X}</span>
        </div>
        <div className="score-item">
          <span className="score-label">Draws</span>
          <span className="score-value">{scores.draws}</span>
        </div>
        <div className="score-item">
          <span className="score-label">{mode === 'bot' ? 'AI Bot' : 'Player O'}</span>
          <span className="score-value">{scores.O}</span>
        </div>
      </div>

      <div className="board-wrapper">
        <div className={`board ${gameOver ? 'game-over' : ''}`}>
          {board.map((cell, index) => (
            <button
              key={index}
              className={`cell ${cell ? 'filled' : ''} ${cell === 'X' ? 'x' : cell === 'O' ? 'o' : ''}`}
              onClick={() => handleCellClick(index)}
              disabled={gameOver || isAIThinking}
            >
              <span className="cell-content">{cell}</span>
            </button>
          ))}
        </div>

        {gameOver && (
          <div className="game-result">
            <div className="result-content">
              <h3 className="result-title">
                {winner === 'draw' ? '🤝 It\'s a Draw!' : 
                 winner === 'X' ? '🎉 Player X Wins!' : 
                 mode === 'bot' ? '🤖 AI Bot Wins!' : '🎉 Player O Wins!'}
              </h3>
              <div className="result-actions">
                <button className="play-again-btn" onClick={resetGame}>
                  Play Again
                </button>
                <button className="reset-scores-btn" onClick={resetScores}>
                  Reset Scores
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default GameBoard