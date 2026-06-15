import { useEffect, useState } from 'react'
import { runCommand } from '../game/commands'
import { attackMouse, isAdjacent, mouseMaxHealth, playerMaxHealth } from '../game/level'
import {
  ROOM1_ID,
  ROOM3_ID,
  ROOM3_KEY_SPAWN,
  ROOM3_T3_TELEPORTER,
  ROOM3_RETURN_TELEPORTER,
  getCatPosition,
  getMousePosition,
  getTeleporterDestination,
  isSamePosition,
  isWall,
  startPosition,
  drawMap,
} from '../game/map'
import type { GameMode, Position } from '../game/types'
import HelpPanel from './HelpPanel'
import ObjectivePanel from './ObjectivePanel'
import StatusBar from './StatusBar'
import { gameIntroMessage } from '../game/narrative'

export default function GameScreen() {
  const [currentRoomId, setCurrentRoomId] = useState(ROOM1_ID)
  const [player, setPlayer] = useState(startPosition)
  const [playerHealth] = useState(playerMaxHealth)
  const [mouseHealth, setMouseHealth] = useState(mouseMaxHealth)
  const [isRoom3CatAlive, setIsRoom3CatAlive] = useState(true)
  const [isRoom3KeyAvailable, setIsRoom3KeyAvailable] = useState(false)
  const [isRoom3DoorUnlocked, setIsRoom3DoorUnlocked] = useState(false)
  const [isRoom3WallAfterKeyPlaced, setIsRoom3WallAfterKeyPlaced] = useState(false)
  const [showHelp, setShowHelp] = useState(true)
  const [mode, setMode] = useState<GameMode>('normal')
  const [commandInput, setCommandInput] = useState('')
  const [messages, setMessages] = useState([gameIntroMessage])
  const [message, setMessage] = useState(gameIntroMessage)
  const [isDead, setIsDead] = useState(false)
  const [hasEscaped, setHasEscaped] = useState(false)

  const isMouseAlive = mouseHealth > 0
  const doorUnlocked = currentRoomId === ROOM1_ID && !isMouseAlive
  const room1MousePosition = getMousePosition(currentRoomId)
  const room3CatPosition = getCatPosition(currentRoomId)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (isDead || hasEscaped) return

      if (mode === 'command') {
        handleCommandKey(event)
        return
      }

      if (isDead) return

      if (event.key === '?') {
        event.preventDefault()
        setShowHelp((current) => !current)
        return
      }

      if (event.key === ':') {
        event.preventDefault()
        setMode('command')
        setCommandInput('')
        return
      }

      if (event.key === 'x') {
        event.preventDefault()
        attack()
        return
      }

      const movement = getMovement(event.key)
      if (!movement) return

      event.preventDefault()
      movePlayer(movement)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [commandInput, currentRoomId, doorUnlocked, hasEscaped, isDead, isMouseAlive, isRoom3CatAlive, isRoom3DoorUnlocked, isRoom3WallAfterKeyPlaced, isRoom3KeyAvailable, mode, mouseHealth, player])

  function addMessage(nextMessage: string) {
    setMessage(nextMessage)
    setMessages((current) => [nextMessage, ...current].slice(0, 6))
  }

  function canUseRoom3Teleporter(next: Position) {
    if (!isSamePosition(next, ROOM3_RETURN_TELEPORTER) && !isSamePosition(next, ROOM3_T3_TELEPORTER)) {
      return true
    }

    if (isSamePosition(next, ROOM3_RETURN_TELEPORTER) && isRoom3CatAlive) {
      addMessage('The teleporter shimmers but remains sealed until the cat is defeated.')
      return false
    }

    if (isSamePosition(next, ROOM3_T3_TELEPORTER) && !isRoom3DoorUnlocked) {
      addMessage('Unlock the door first.')
      return false
    }

    return true
  }

  function attack() {
    if (currentRoomId === ROOM1_ID) {
      if (!isMouseAlive) {
        addMessage('The mouse is already defeated.')
        return
      }

      if (!room1MousePosition || !isAdjacent(player, room1MousePosition)) {
        addMessage('You swing at the empty air. Move next to the mouse first.')
        return
      }

      const result = attackMouse(mouseHealth)
      setMouseHealth(result.mouseHealth)
      addMessage(result.message)
      return
    }

    if (currentRoomId === ROOM3_ID) {
      if (!isRoom3CatAlive) {
        addMessage('The cat is already defeated.')
        return
      }

      if (!room3CatPosition || !isAdjacent(player, room3CatPosition)) {
        addMessage('You swing at the empty air. Move next to the cat first.')
        return
      }

      setIsRoom3CatAlive(false)
      setIsRoom3KeyAvailable(true)
      addMessage('The cat falls. A key appears from the shattered lock.')
      return
    }

    addMessage('You swing at the empty air. Nothing is close enough.')
  }

  function movePlayer(movement: Position) {
    const next = { x: player.x + movement.x, y: player.y + movement.y }
    const canMoveThroughWall = !isWall(currentRoomId, next, {
      room1DoorUnlocked: doorUnlocked,
      room3DoorUnlocked: isRoom3DoorUnlocked,
      room3WallAfterKeyPlaced: isRoom3WallAfterKeyPlaced,
    })

    if (!canMoveThroughWall) {
      addMessage('That path is blocked. Try another motion.')
      return
    }

    if (isMouseAlive && room1MousePosition && isSamePosition(next, room1MousePosition)) {
      addMessage('That path is blocked. Try another motion.')
      return
    }

    if (currentRoomId === ROOM3_ID && isRoom3CatAlive && room3CatPosition && isSamePosition(next, room3CatPosition)) {
      addMessage('That path is blocked. Try another motion.')
      return
    }

    setPlayer(next)

    if (currentRoomId === ROOM3_ID && isRoom3KeyAvailable && isSamePosition(next, ROOM3_KEY_SPAWN)) {
      setIsRoom3KeyAvailable(false)
      setIsRoom3DoorUnlocked(true)
      setIsRoom3WallAfterKeyPlaced(true)
      addMessage('You pick up the key. The room door opens and a wall clicks into place.')
      return
    }

    if (currentRoomId === ROOM1_ID && isMouseAlive && room1MousePosition && isAdjacent(next, room1MousePosition)) {
      addMessage('You are next to the mouse. Press x to strike.')
      return
    }

    const roomTeleporter = getTeleporterDestination(currentRoomId, next)
    if (roomTeleporter) {
      if (currentRoomId === ROOM3_ID && !canUseRoom3Teleporter(next)) {
        return
      }

      setCurrentRoomId(roomTeleporter.toRoom)
      setPlayer(roomTeleporter.target)
      addMessage('The teleporter activates.')
      return
    }

    addMessage('You move through the cell.')
  }

  function restartGame(messageText = gameIntroMessage) {
    setCurrentRoomId(ROOM1_ID)
    setPlayer(startPosition)
    setMouseHealth(mouseMaxHealth)
    setIsRoom3CatAlive(true)
    setIsRoom3KeyAvailable(false)
    setIsRoom3DoorUnlocked(false)
    setIsRoom3WallAfterKeyPlaced(false)
    setIsDead(false)
    setHasEscaped(false)
    setShowHelp(true)
    setMessages([messageText])
    setMessage(messageText)
  }

  function handleCommandKey(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault()
      setMode('normal')
      setCommandInput('')
      addMessage('Back to NORMAL mode.')
      return
    }

    if (event.key === 'Enter') {
      event.preventDefault()
      const result = runCommand(commandInput, { doorUnlocked })
      setMode('normal')
      setCommandInput('')
      if (result.shouldRestart) {
        restartGame(result.message)
      } else {
        addMessage(result.showIntro ? gameIntroMessage : result.message)
        setIsDead(Boolean(result.isTrap))
        setHasEscaped(Boolean(result.escaped))
      }
      return
    }

    if (event.key === 'Backspace') {
      event.preventDefault()
      setCommandInput((current) => current.slice(0, -1))
      return
    }

    if (event.key.length === 1) {
      event.preventDefault()
      setCommandInput((current) => `${current}${event.key}`)
    }
  }

  return (
    <section className="game-screen">
      <section className="main-panel" aria-label="Prison room">
        <pre className="ascii-map">
          {drawMap(currentRoomId, player, {
            mouseHealth,
            room3CatAlive: isRoom3CatAlive,
            room3DoorUnlocked: isRoom3DoorUnlocked,
            room3KeyAvailable: isRoom3KeyAvailable,
            room3WallAfterKeyPlaced: isRoom3WallAfterKeyPlaced,
          })}
        </pre>
        <div className="legend">
          <span>@ you</span>
          <span>M mouse</span>
          <span>m defeated mouse</span>
          <span>C cat</span>
          <span>K key</span>
          <span>T teleporter</span>
          <span>D locked door</span>
          <span>O open door</span>
          <span># wall</span>
        </div>
      </section>
      <section className="side-column">
        <ObjectivePanel />
        <HelpPanel showHelp={showHelp} playerHealth={playerHealth} mouseHealth={mouseHealth} messages={messages} />
      </section>
      <StatusBar
        mode={mode}
        message={message}
        commandInput={commandInput}
        isCommandOpen={mode === 'command'}
      />
    </section>
  )
}

function getMovement(key: string): Position | null {
  if (key === 'h') return { x: -1, y: 0 }
  if (key === 'j') return { x: 0, y: 1 }
  if (key === 'k') return { x: 0, y: -1 }
  if (key === 'l') return { x: 1, y: 0 }
  return null
}
