// Check for winner and game state
export const checkWinner = (board) => {
  const winPatterns = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6] // diagonals
  ]

  for (let pattern of winPatterns) {
    const [a, b, c] = pattern
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], winPattern: pattern, isDraw: false }
    }
  }

  const isDraw = board.every(cell => cell !== null)
  return { winner: null, winPattern: null, isDraw }
}

// Get available moves
export const getAvailableMoves = (board) => {
  return board.reduce((moves, cell, index) => {
    if (cell === null) moves.push(index)
    return moves
  }, [])
}

// AI move logic with different difficulty levels
export const makeAIMove = (board, difficulty = 'hard') => {
  const availableMoves = getAvailableMoves(board)
  
  if (availableMoves.length === 0) return -1

  if (difficulty === 'easy') {
    // Random move
    return availableMoves[Math.floor(Math.random() * availableMoves.length)]
  }

  // Hard difficulty - use minimax algorithm
  return getBestMove(board)
}

// Minimax algorithm for AI
const getBestMove = (board) => {
  let bestScore = -Infinity
  let bestMove = -1

  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) {
      board[i] = 'O'
      const score = minimax(board, 0, false)
      board[i] = null
      
      if (score > bestScore) {
        bestScore = score
        bestMove = i
      }
    }
  }
  
  return bestMove
}

const minimax = (board, depth, isMaximizing) => {
  const result = checkWinner(board)
  
  if (result.winner === 'O') return 10 - depth
  if (result.winner === 'X') return depth - 10
  if (result.isDraw) return 0

  if (isMaximizing) {
    let bestScore = -Infinity
    for (let i = 0; i < board.length; i++) {
      if (board[i] === null) {
        board[i] = 'O'
        const score = minimax(board, depth + 1, false)
        board[i] = null
        bestScore = Math.max(score, bestScore)
      }
    }
    return bestScore
  } else {
    let bestScore = Infinity
    for (let i = 0; i < board.length; i++) {
      if (board[i] === null) {
        board[i] = 'X'
        const score = minimax(board, depth + 1, true)
        board[i] = null
        bestScore = Math.min(score, bestScore)
      }
    }
    return bestScore
  }
}