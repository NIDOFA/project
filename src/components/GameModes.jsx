import { playSound } from '../utils/sounds'
import './GameModes.css'

const GameModes = ({ onModeSelect }) => {
  const modes = [
    {
      id: 'bot',
      title: 'vs AI Bot',
      description: 'Challenge our smart AI',
      icon: '🤖',
      color: 'bot'
    },
    {
      id: 'local',
      title: 'Local 1v1',
      description: 'Play with a friend',
      icon: '👥',
      color: 'local'
    },
    {
      id: 'online',
      title: 'Online Match',
      description: 'Find random opponent',
      icon: '🌐',
      color: 'online'
    }
  ]

  const handleModeClick = (mode) => {
    playSound('select')
    setTimeout(() => onModeSelect(mode), 150)
  }

  return (
    <div className="game-modes">
      <div className="modes-grid">
        {modes.map((mode) => (
          <button
            key={mode.id}
            className={`mode-card mode-${mode.color}`}
            onClick={() => handleModeClick(mode.id)}
          >
            <div className="mode-icon">{mode.icon}</div>
            <h3 className="mode-title">{mode.title}</h3>
            <p className="mode-description">{mode.description}</p>
            <div className="mode-shine"></div>
          </button>
        ))}
      </div>
    </div>
  )
}

export default GameModes