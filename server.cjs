const express = require('express')
const http = require('http')
const socketIo = require('socket.io')
const cors = require('cors')

const app = express()
const server = http.createServer(app)
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
})

app.use(cors())
app.use(express.json())

// Game state management
const games = new Map()
const waitingPlayers = new Map()
const activePlayers = new Map()

// Utility functions
const checkWinner = (board) => {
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

const createGame = (player1, player2) => {
  const gameId = `game_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  const game = {
    id: gameId,
    players: {
      X: player1,
      O: player2
    },
    board: Array(9).fill(null),
    currentPlayer: 'X',
    gameState: 'playing'
  }
  
  games.set(gameId, game)
  return game
}

const findOpponent = (currentPlayerId) => {
  for (const [playerId, playerData] of waitingPlayers) {
    if (playerId !== currentPlayerId) {
      return { playerId, playerData }
    }
  }
  return null
}

io.on('connection', (socket) => {
  console.log(`Player connected: ${socket.id}`)

  socket.on('joinGame', ({ nickname }) => {
    // Check if nickname is already taken
    const isNicknameTaken = Array.from(activePlayers.values()).some(
      player => player.nickname.toLowerCase() === nickname.toLowerCase()
    )
    
    if (isNicknameTaken) {
      socket.emit('nicknameRejected', { 
        message: 'Nickname is already taken. Please choose another one.' 
      })
      return
    }

    // Add player to active players
    activePlayers.set(socket.id, {
      id: socket.id,
      nickname: nickname,
      socketId: socket.id
    })

    // Check for waiting opponent
    const opponent = findOpponent(socket.id)
    
    if (opponent) {
      // Match found - start game
      const player1 = waitingPlayers.get(opponent.playerId)
      const player2 = activePlayers.get(socket.id)
      
      const game = createGame(player1, player2)
      
      // Remove players from waiting queue
      waitingPlayers.delete(opponent.playerId)
      
      // Add players to game
      player1.gameId = game.id
      player2.gameId = game.id
      
      // Join both players to game room
      io.sockets.sockets.get(opponent.playerId)?.join(game.id)
      socket.join(game.id)
      
      // Notify both players
      io.to(opponent.playerId).emit('gameStart', {
        opponent: player2.nickname,
        board: game.board,
        currentPlayer: game.currentPlayer
      })
      
      socket.emit('gameStart', {
        opponent: player1.nickname,
        board: game.board,
        currentPlayer: game.currentPlayer
      })
      
      console.log(`Game started: ${player1.nickname} vs ${player2.nickname}`)
    } else {
      // No opponent found - add to waiting queue
      waitingPlayers.set(socket.id, activePlayers.get(socket.id))
      socket.emit('nicknameAccepted', { symbol: 'X' })
      console.log(`Player ${nickname} is waiting for opponent`)
    }
  })

  socket.on('makeMove', ({ index }) => {
    const player = activePlayers.get(socket.id)
    if (!player || !player.gameId) return

    const game = games.get(player.gameId)
    if (!game || game.gameState !== 'playing') return

    // Check if it's the player's turn
    const playerSymbol = game.players.X.id === socket.id ? 'X' : 'O'
    if (game.currentPlayer !== playerSymbol) return

    // Check if cell is empty
    if (game.board[index] !== null) return

    // Make the move
    game.board[index] = playerSymbol
    
    // Check for winner
    const result = checkWinner(game.board)
    
    if (result.winner || result.isDraw) {
      game.gameState = 'finished'
      io.to(game.id).emit('gameEnd', {
        winner: result.isDraw ? 'draw' : result.winner,
        board: game.board
      })
      console.log(`Game ${game.id} ended: ${result.isDraw ? 'Draw' : `Winner: ${result.winner}`}`)
    } else {
      // Switch turns
      game.currentPlayer = game.currentPlayer === 'X' ? 'O' : 'X'
      io.to(game.id).emit('gameUpdate', {
        board: game.board,
        currentPlayer: game.currentPlayer
      })
    }
  })

  socket.on('playAgain', () => {
    const player = activePlayers.get(socket.id)
    if (!player || !player.gameId) return

    const game = games.get(player.gameId)
    if (!game) return

    // Reset game
    game.board = Array(9).fill(null)
    game.currentPlayer = 'X'
    game.gameState = 'playing'

    io.to(game.id).emit('gameStart', {
      opponent: game.players.X.id === socket.id ? game.players.O.nickname : game.players.X.nickname,
      board: game.board,
      currentPlayer: game.currentPlayer
    })
  })

  socket.on('leaveGame', () => {
    handlePlayerDisconnect(socket.id)
  })

  socket.on('disconnect', () => {
    console.log(`Player disconnected: ${socket.id}`)
    handlePlayerDisconnect(socket.id)
  })
})

function handlePlayerDisconnect(playerId) {
  const player = activePlayers.get(playerId)
  
  if (player) {
    // Remove from waiting queue if present
    waitingPlayers.delete(playerId)
    
    // Handle active game
    if (player.gameId) {
      const game = games.get(player.gameId)
      if (game) {
        // Notify opponent
        const opponentId = game.players.X.id === playerId ? game.players.O.id : game.players.X.id
        const opponentSocket = io.sockets.sockets.get(opponentId)
        
        if (opponentSocket) {
          opponentSocket.emit('opponentLeft')
          opponentSocket.leave(game.id)
          
          // Reset opponent's game state
          const opponent = activePlayers.get(opponentId)
          if (opponent) {
            delete opponent.gameId
          }
        }
        
        // Clean up game
        games.delete(player.gameId)
      }
    }
    
    // Remove from active players
    activePlayers.delete(playerId)
  }
}

const PORT = process.env.PORT || 3001

server.listen(PORT, () => {
  console.log(`🚀 Tic Tac Toe server running on port ${PORT}`)
  console.log(`🎮 Ready for online multiplayer games!`)
})