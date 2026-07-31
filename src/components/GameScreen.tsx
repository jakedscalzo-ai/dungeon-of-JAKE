import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { runCommand } from '../game/commands'
import { isAdjacent } from '../game/level'
import {
  buildMapCells,
  cloneRoomMap,
  ROOM4_ID,
  ROOM2_ID,
  ROOM1_LEVEL2_ID,
  ROOM3_ID,
  ROOM5_ID,
  ROOM7_ID,
  ROOM6_ID,
  ROOM6_T6_TELEPORTER,
  ROOM6_T5_TELEPORTER,
  ROOM2_ABOVE_SECOND_TELEPORTER,
  ROOM2_MIDDLE_TELEPORTER_TARGET,
  ROOM1_ID,
  ROOM1_ROOM6_TELEPORTER,
  ROOM1_LEVEL2_INACTIVE_TELEPORTER,
  TRAINING_DOJO_ID,
  TRAINING_DOJO_RETURN_TELEPORTER,
  DOJO_CHALLENGE_ID,
  DOJO_HARD_CHALLENGE_ID,
  DOJO_FAST_CHALLENGE_ID,
  DOJO_REWARD_ID,
  DOJO_REWARD_RETURN_TELEPORTER,
  DOJO_GAUNTLET_ID,
  DOJO_FINAL_REWARD_ID,
  DOJO_FINAL_REWARD_TELEPORTER,
  ROOM1_LEVEL3_ID,
  ROOM2_LEVEL3_ID,
  ROOM3_LEVEL3_ID,
  ROOM4_LEVEL3_ID,
  ROOM5_LEVEL3_ID,
  ROOM6_LEVEL3_ID,
  ROOM1_LEVEL4_ID,
  ROOM2_LEVEL4_ID,
  ROOM3_LEVEL4_ID,
  ROOM4_LEVEL4_ID,
  ROOM1_LEVEL5_ID,
  ROOM2_LEVEL5_ID,
  ROOM3_LEVEL5_ID,
  ROOM6_LEVEL3_LEVEL_SELECT_TELEPORTER,
  ROOM4_LEVEL4_LEVEL_SELECT_TELEPORTER,
  getRoomTemplate,
  getTeleporterDestination,
  getDoorPosition,
  getRoomStartPosition,
  getInitialRoomMap,
  getTileAt,
} from '../game/map'
import type { RoomId } from '../game/map'
import type { GameMode, Position } from '../game/types'
import HelpPanel from './HelpPanel'
import ObjectivePanel from './ObjectivePanel'
import StatusBar from './StatusBar'
import { gameIntroMessage } from '../game/narrative'

type ParticleType = 'dust' | 'debris' | 'spark' | 'glow'
type PlayerAnimMode = 'idle' | 'walk' | 'run' | 'hurt' | 'victory' | 'bump' | 'attack' | 'block-fail'
type DoorAnimState = 'closed' | 'opening' | 'open'
type Particle = {
  id: number
  type: ParticleType
  x: number
  y: number
  vx: number
  vy: number
  size: number
  life: number
  maxLife: number
}

type ArrowShot = {
  id: number
  x: number
  y: number
  path: Position[]
}

type Movement = {
  x: number
  y: number
  isRun: boolean
}

type PlayerAnimation = {
  mode: PlayerAnimMode
  frame: number
  expiresAt: number
}

type DoorAnimation = {
  state: DoorAnimState
  frame: number
}
type ArmorId = 'cat' | 'quickdraw'
type WeaponId = 'bow'

const FRAME_MS = 90
const DOOR_OPENING_FRAMES = 6
const SPECIAL_BLOCK_LEFT_TARGET = { x: 5, y: 9 }
const SECRET_LEFT_BLOCK_TARGET = { x: 3, y: 8 }
const SECRET_VERTICAL_BLOCK_TARGET = { x: 4, y: 8 }
const ROOM1_SLIDING_LEFT_BLOCK_TARGET = { x: 17, y: 1 }
const ROOM1_SECRET_TELEPORTER = { x: 5, y: 1 }
const ROOM1_TOP_RIGHT_TELEPORTER = { x: 17, y: 2 }
const ROOM1_SECOND_TELEPORTER = { x: 15, y: 5 }
const SPECIAL_BLOCK_UP_TARGET = { x: 6, y: 12 }
// Single-use right-moving block: room 1, position requested by user as "x8 y13".
const SINGLE_USE_RIGHT_SPECIAL_TARGET = { x: 8, y: 13 }
const SINGLE_USE_RIGHT_SPECIAL_END = { x: 9, y: 13 }
const WALL_AFTER_KEY_TILE = { x: 6, y: 10 }
const ROOM1_SECRET_TELEPORTER_CHAR = 'T'
const PLAYER_FRAMES: Record<PlayerAnimMode, number> = {
  idle: 4,
  walk: 6,
  run: 8,
  hurt: 4,
  victory: 4,
  bump: 4,
  attack: 6,
  'block-fail': 4,
}
const PLAYER_DURATIONS: Record<Exclude<PlayerAnimMode, 'idle'>, number> = {
  walk: 620,
  run: 520,
  hurt: 380,
  victory: 840,
  bump: 320,
  attack: 360,
  'block-fail': 380,
}
const TILE_SIZE = 38.4
const ROOM6_TILE_SIZE = TILE_SIZE * 0.95

function getTileSizeForRoom(roomId: RoomId) {
  return roomId === ROOM6_ID ? ROOM6_TILE_SIZE : TILE_SIZE
}
const CAT_HITS_TO_DISPEL = 3
const SIDE_KICK_COOLDOWN_MS = 2000
const BOW_COOLDOWN_MS = 3000
const QUICKDRAW_SIDE_KICK_COOLDOWN_MS = 1000
const QUICKDRAW_BOW_COOLDOWN_MS = 2000
const BOW_RANGE = 4
const ROOM_TRANSITION_DURATION = 320
const DOJO_MAX_HEALTH = 3
const CAT_ATTACK_WINDUP_MS = 500
const OFFSCREEN_PLAYER: Position = { x: -99, y: -99 }
const DOJO_CUTSCENE_PLAYER_TARGET: Position = { x: 4, y: 1 }
const DOJO_DIALOGUE = [
  'You found the dojo. I will teach you two moves because now the cats can move around and attack you.',
  'First: the side kick. Press S to strike an enemy up to two tiles away.',
  'Second: the dash. Move with h j k l, then press Space to dash two tiles that way. You can practice your new moves on these dummies.',
]
const DEBUG_DISABLE_SECRET_TELEPORTERS = false
const MAX_LEVELS = 5
const LEVEL_MENU_LEVELS = Array.from({ length: MAX_LEVELS }, (_, index) => index + 1)
const ROOM1_START_SPAWN = getRoomStartPosition(ROOM1_ID)
const ROOM2_LEVEL3_LEFT_UNLOCK_DOOR: Position = { x: 6, y: 14 }
const ROOM2_LEVEL5_CLEAR_KEY_POSITION: Position = { x: 1, y: 18 }
const ROOM2_LEVEL5_BOTTOM_LEFT_MIN_Y = 6
const ROOM2_LEVEL5_BOTTOM_LEFT_MAX_X = 17
const LEVEL_START_ROOMS: Partial<Record<number, RoomId>> = {
  1: ROOM1_ID,
  2: ROOM1_LEVEL2_ID,
  3: ROOM1_LEVEL3_ID,
  4: ROOM1_LEVEL4_ID,
  5: ROOM1_LEVEL5_ID,
}

const LEVEL_ROOM_OPTIONS: Record<number, Array<{ label: string; roomId: RoomId }>> = {
  1: [
    { label: 'Room 1', roomId: ROOM1_ID },
    { label: 'Room 2', roomId: ROOM2_ID },
    { label: 'Room 3', roomId: ROOM3_ID },
    { label: 'Room 4', roomId: ROOM4_ID },
    { label: 'Room 5', roomId: ROOM5_ID },
    { label: 'Room 6', roomId: ROOM6_ID },
    { label: 'Room 7', roomId: ROOM7_ID },
  ],
  2: [
    { label: 'Room 1', roomId: ROOM1_LEVEL2_ID },
    { label: 'Training Dojo', roomId: TRAINING_DOJO_ID },
    { label: 'Dojo Challenge', roomId: DOJO_CHALLENGE_ID },
    { label: 'Hard Dojo Challenge', roomId: DOJO_HARD_CHALLENGE_ID },
    { label: 'Fast Dojo Challenge', roomId: DOJO_FAST_CHALLENGE_ID },
    { label: 'Dojo Reward', roomId: DOJO_REWARD_ID },
    { label: 'Dojo Gauntlet', roomId: DOJO_GAUNTLET_ID },
    { label: 'Final Dojo Reward', roomId: DOJO_FINAL_REWARD_ID },
  ],
  3: [
    { label: 'Room 1', roomId: ROOM1_LEVEL3_ID },
    { label: 'Room 2', roomId: ROOM2_LEVEL3_ID },
    { label: 'Room 3', roomId: ROOM3_LEVEL3_ID },
    { label: 'Room 4', roomId: ROOM4_LEVEL3_ID },
    { label: 'Room 5', roomId: ROOM5_LEVEL3_ID },
    { label: 'Room 6', roomId: ROOM6_LEVEL3_ID },
  ],
  4: [
    { label: 'Room 1', roomId: ROOM1_LEVEL4_ID },
    { label: 'Room 2', roomId: ROOM2_LEVEL4_ID },
    { label: 'Room 3', roomId: ROOM3_LEVEL4_ID },
    { label: 'Room 4', roomId: ROOM4_LEVEL4_ID },
  ],
  5: [
    { label: 'Room 1', roomId: ROOM1_LEVEL5_ID },
    { label: 'Room 2', roomId: ROOM2_LEVEL5_ID },
    { label: 'Room 3', roomId: ROOM3_LEVEL5_ID },
  ],
}

const DOJO_CHALLENGE_SPEEDS: Partial<Record<RoomId, number>> = {
  [DOJO_CHALLENGE_ID]: 1500,
  [DOJO_HARD_CHALLENGE_ID]: 1000,
  [DOJO_FAST_CHALLENGE_ID]: 1500,
  [DOJO_GAUNTLET_ID]: 1000,
  [ROOM1_LEVEL3_ID]: 1000,
  [ROOM2_LEVEL3_ID]: 1000,
  [ROOM3_LEVEL3_ID]: 1000,
  [ROOM4_LEVEL3_ID]: 1000,
  [ROOM5_LEVEL3_ID]: 1000,
  [ROOM1_LEVEL4_ID]: 1000,
}

const REWARD_DIALOGUE = [
  'You completed the three challenge rooms.',
  'Take this armor. Cat hits now only take half a heart.',
  'Here is a potion. Use it to heal your hearts. Press i to open your inventory and press u to use a potion.',
]
const QUICKDRAW_ARMOR_NAME = 'Quickdraw Armor'

type SecretRoom1TeleporterDestination = {
  targetRoom: RoomId
  targetEntrance: Position
}
type TeleporterDirection = 'left' | 'right' | 'up' | 'down'
type TeleporterDestinationTransition = {
  targetRoom: RoomId
  targetEntrance: Position
  direction?: TeleporterDirection
}

export default function GameScreen() {
  const mainPanelRef = useRef<HTMLElement | null>(null)
  const legendRef = useRef<HTMLDivElement | null>(null)
  const [currentRoomId, setCurrentRoomId] = useState<RoomId>(ROOM1_ID)
  const [roomStates, setRoomStates] = useState<Record<number, ReturnType<typeof getInitialRoomMap>>>(() => ({
    [ROOM1_ID]: getInitialRoomMap(ROOM1_ID),
  }))
  const [player, setPlayer] = useState<Position>(ROOM1_START_SPAWN)
  const roomState = roomStates[currentRoomId] ?? getInitialRoomMap(currentRoomId)
  const [playerHealth, setPlayerHealth] = useState(DOJO_MAX_HEALTH)
  const [catHitsByRoom, setCatHitsByRoom] = useState<Record<number, Record<string, number>>>({})
  const [defeatedCatsByRoom, setDefeatedCatsByRoom] = useState<Record<number, Record<string, true>>>({})
  const [showHelp, setShowHelp] = useState(true)
  const [mode, setMode] = useState<GameMode>('normal')
  const [currentLevel, setCurrentLevel] = useState(1)
  const [selectedLevel, setSelectedLevel] = useState(2)
  const [levelSelectMaxLevel, setLevelSelectMaxLevel] = useState(MAX_LEVELS)
  const [shouldChooseRoomAfterLevelSelect, setShouldChooseRoomAfterLevelSelect] = useState(false)
  const [roomSelectLevel, setRoomSelectLevel] = useState<number | null>(null)
  const [selectedRoomOption, setSelectedRoomOption] = useState(0)
  const [unlockedLevels, setUnlockedLevels] = useState<Record<number, true>>({ 1: true })
  const [commandInput, setCommandInput] = useState('')
  const [messages, setMessages] = useState([gameIntroMessage])
  const [message, setMessage] = useState(gameIntroMessage)
  const [isDead, setIsDead] = useState(false)
  const [hasEscaped, setHasEscaped] = useState(false)
  const [hasSeenFinalRoom, setHasSeenFinalRoom] = useState(false)
  const [playerAnimation, setPlayerAnimation] = useState<PlayerAnimation>({
    mode: 'idle',
    frame: 0,
    expiresAt: 0,
  })
  const [doorAnimation, setDoorAnimation] = useState<DoorAnimation>({ state: 'closed', frame: 0 })
  const [particles, setParticles] = useState<Particle[]>([])
  const [keyCount, setKeyCount] = useState(0)
  const [movingSpecialBlock, setMovingSpecialBlock] = useState<Position | null>(null)
  const [hasUsedSingleRightSpecial, setHasUsedSingleRightSpecial] = useState(false)
  const [room3Level3BlockMoves, setRoom3Level3BlockMoves] = useState(0)
  const [secretVerticalSpecialBlockByRoom, setSecretVerticalSpecialBlockByRoom] = useState<Record<RoomId, Position>>({})
  const [secretTeleporterInRoom1, setSecretTeleporterInRoom1] = useState<SecretRoom1TeleporterDestination | null>(null)
  const [hasReplacedRoom1SecondTeleporter, setHasReplacedRoom1SecondTeleporter] = useState(false)
  const [unlockedRoomTransitionTeleporters, setUnlockedRoomTransitionTeleporters] = useState<Record<RoomId, true>>({})
  const [hasCompletedDojoTraining, setHasCompletedDojoTraining] = useState(false)
  const [hasLearnedDojoMoves, setHasLearnedDojoMoves] = useState(false)
  const [hasCatArmor, setHasCatArmor] = useState(false)
  const [hasQuickdrawArmor, setHasQuickdrawArmor] = useState(false)
  const [equippedArmor, setEquippedArmor] = useState<ArmorId | null>(null)
  const [heartPotions, setHeartPotions] = useState(0)
  const [goldCoins, setGoldCoins] = useState(0)
  const [hasBow, setHasBow] = useState(false)
  const [equippedWeapon, setEquippedWeapon] = useState<WeaponId | null>(null)
  const [showInventory, setShowInventory] = useState(false)
  const [showGearDetails, setShowGearDetails] = useState(false)
  const [gearInfoMessage, setGearInfoMessage] = useState<string | null>(null)
  const [selectedInventoryItem, setSelectedInventoryItem] = useState(0)
  const [selectedGearItem, setSelectedGearItem] = useState(0)
  const [showShop, setShowShop] = useState(false)
  const [selectedShopItem, setSelectedShopItem] = useState(0)
  const [shopMessage, setShopMessage] = useState<string | null>(null)
  const [potionNotice, setPotionNotice] = useState<string | null>(null)
  const [isDamageFlashActive, setIsDamageFlashActive] = useState(false)
  const [dojoCutsceneStep, setDojoCutsceneStep] = useState<number | null>(null)
  const [rewardDialogueStep, setRewardDialogueStep] = useState<number | null>(null)
  const [isDojoAutoWalking, setIsDojoAutoWalking] = useState(false)
  const [lastMoveDirection, setLastMoveDirection] = useState<Movement>({ x: 1, y: 0, isRun: false })
  const [sideKickReadyAt, setSideKickReadyAt] = useState(0)
  const [bowReadyAt, setBowReadyAt] = useState(0)
  const [arrowShots, setArrowShots] = useState<ArrowShot[]>([])
  const [nowMs, setNowMs] = useState(() => Date.now())
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [transitionDirection, setTransitionDirection] = useState<'left' | 'right' | 'up' | 'down'>('left')
  const [transitionFromRoom, setTransitionFromRoom] = useState<RoomId>(0)
  const [transitionToRoom, setTransitionToRoom] = useState<RoomId>(0)
  const [transitionEntrance, setTransitionEntrance] = useState<Position | null>(null)
  const [transitionOffsetPx, setTransitionOffsetPx] = useState(0)
  const particleId = useRef(0)
  const arrowShotId = useRef(0)
  const movingSpecialBlockTimer = useRef<number | null>(null)
  const roomTransitionTimer = useRef<number | null>(null)
  const dojoAutoWalkTimer = useRef<number | null>(null)
  const catAttackTimer = useRef<number | null>(null)
  const damageFlashTimer = useRef<number | null>(null)
  const doorUnlocked = isMainDoorUnlocked()
  const activeDoorPosition = getDoorPosition(currentRoomId)
  const allMapRows = buildMapCells(player, roomState, doorUnlocked)
  const fallbackMapRows = buildMapCells(player, getInitialRoomMap(currentRoomId), doorUnlocked)
  const hasRenderableRows = (rows: ReturnType<typeof buildMapCells>) =>
    Array.isArray(rows) && rows.length > 0 && Array.isArray(rows[0]) && rows[0].length > 0
  const safeAllMapRows = hasRenderableRows(allMapRows) ? allMapRows : fallbackMapRows
  const transitionFromMapState = roomStates[transitionFromRoom] ?? getInitialRoomMap(transitionFromRoom)
  const transitionToMapState = roomStates[transitionToRoom] ?? getInitialRoomMap(transitionToRoom)
  const isTransitioningRooms = isTransitioning && transitionEntrance !== null
  const transitionFromRows = isTransitioningRooms
    ? buildMapCells(player, transitionFromMapState, doorUnlocked)
    : []
  const transitionToRows = isTransitioningRooms
    ? buildMapCells(OFFSCREEN_PLAYER, transitionToMapState, doorUnlocked)
    : []
  const safeTransitionFromRows = hasRenderableRows(transitionFromRows) ? transitionFromRows : safeAllMapRows
  const safeTransitionToRows = hasRenderableRows(transitionToRows) ? transitionToRows : safeAllMapRows
  const transitionFromColumns = safeTransitionFromRows[0]?.length ?? 0
  const transitionToColumns = safeTransitionToRows[0]?.length ?? 0
  const transitionFromTileSize = getTileSizeForRoom(transitionFromRoom)
  const transitionToTileSize = getTileSizeForRoom(transitionToRoom)
  const transitionFromWidthPx = transitionFromColumns * transitionFromTileSize
  const transitionToWidthPx = transitionToColumns * transitionToTileSize
  const transitionFromHeightPx = safeTransitionFromRows.length * transitionFromTileSize
  const transitionToHeightPx = safeTransitionToRows.length * transitionToTileSize
  const isTransitionHorizontal = transitionDirection === 'left' || transitionDirection === 'right'
  const isTransitionVertical = transitionDirection === 'up' || transitionDirection === 'down'
  const transitionRows =
    transitionDirection === 'left' || transitionDirection === 'up'
      ? [safeTransitionToRows, safeTransitionFromRows]
      : [safeTransitionFromRows, safeTransitionToRows]
  const mapRows = isTransitioningRooms ? safeTransitionFromRows : safeAllMapRows
  const mapColumns = mapRows[0]?.length ?? 0
  const currentTileSize = getTileSizeForRoom(currentRoomId)
  const mapHeightPx = mapRows.length * currentTileSize
  const mapWidthPx = mapColumns * currentTileSize
  const viewportWidthPx = isTransitioningRooms
    ? Math.max(transitionFromWidthPx, transitionToWidthPx)
    : mapWidthPx
  const viewportHeightPx = isTransitioningRooms
    ? Math.max(transitionFromHeightPx, transitionToHeightPx)
    : mapHeightPx
  const transitionTrackWidthPx = isTransitionHorizontal
    ? transitionFromWidthPx + transitionToWidthPx
    : Math.max(transitionFromWidthPx, transitionToWidthPx)
  const transitionTrackHeightPx = isTransitionHorizontal
    ? Math.max(transitionFromHeightPx, transitionToHeightPx)
    : transitionFromHeightPx + transitionToHeightPx
  const adjacentLockedDoor = getLockedAdjacentDoorPosition(currentRoomId)
  const canUnlockDoor =
    keyCount > 0 && adjacentLockedDoor !== null && canUnlockDoorFromCurrentSide(currentRoomId, adjacentLockedDoor)
  const canOpenChest = Boolean(getAdjacentChestPosition())
  const isNextToFinalGate = Boolean(getAdjacentFinalGatePosition())
  const LEVEL_SELECT_DEFAULT_TEXT = `LEVEL ${currentLevel} COMPLETE!`
  const [mapScale, setMapScale] = useState(1)
  const isDojoRoom = currentRoomId === TRAINING_DOJO_ID
  const isFinalRoom = currentRoomId === ROOM3_LEVEL5_ID
  const isDojoCutsceneActive = isDojoRoom && !hasCompletedDojoTraining && (isDojoAutoWalking || dojoCutsceneStep !== null)
  const isRewardDialogueActive = currentRoomId === DOJO_REWARD_ID && rewardDialogueStep !== null
  const sideKickCooldownRemaining = Math.max(0, sideKickReadyAt - nowMs)
  const equippedQuickdrawArmor = equippedArmor === 'quickdraw' && hasQuickdrawArmor
  const activeSideKickCooldownMs = equippedQuickdrawArmor ? QUICKDRAW_SIDE_KICK_COOLDOWN_MS : SIDE_KICK_COOLDOWN_MS
  const activeBowCooldownMs = equippedQuickdrawArmor ? QUICKDRAW_BOW_COOLDOWN_MS : BOW_COOLDOWN_MS
  const sideKickCooldownProgress = sideKickCooldownRemaining / activeSideKickCooldownMs
  const bowCooldownRemaining = Math.max(0, bowReadyAt - nowMs)
  const bowCooldownProgress = bowCooldownRemaining / activeBowCooldownMs

  useEffect(() => {
    if (typeof window === 'undefined') return

    const updateMapScale = () => {
      const target = mainPanelRef.current
      if (!target) return

      const panelStyles = window.getComputedStyle(target)
      const panelPaddingX =
        Number.parseFloat(panelStyles.paddingLeft || '0') + Number.parseFloat(panelStyles.paddingRight || '0')
      const panelPaddingY =
        Number.parseFloat(panelStyles.paddingTop || '0') + Number.parseFloat(panelStyles.paddingBottom || '0')
      const legendHeight = legendRef.current ? legendRef.current.clientHeight : 0

      const availableWidth = Math.max(1, target.clientWidth - panelPaddingX)
      const availableHeight = Math.max(1, target.clientHeight - panelPaddingY - legendHeight)
      const widthScale = availableWidth / Math.max(viewportWidthPx, 1)
      const heightScale = availableHeight / Math.max(viewportHeightPx, 1)
      const nextScale = Math.min(1, widthScale, heightScale)

      setMapScale(Number.isFinite(nextScale) ? Math.max(0.04, nextScale) : 1)
    }

    const resizeObserver = new ResizeObserver(updateMapScale)
    const target = mainPanelRef.current
    if (target) {
      resizeObserver.observe(target)
    }

    const levelLegend = legendRef.current
    if (levelLegend) {
      resizeObserver.observe(levelLegend)
    }

    window.addEventListener('resize', updateMapScale)
    updateMapScale()

    return () => {
      resizeObserver.disconnect()
      window.removeEventListener('resize', updateMapScale)
    }
  }, [currentRoomId, viewportWidthPx, viewportHeightPx, mapColumns, isTransitioningRooms])

  useEffect(() => {
    if (sideKickCooldownRemaining <= 0 && bowCooldownRemaining <= 0) return

    const cooldownTimer = window.setInterval(() => {
      setNowMs(Date.now())
    }, 50)

    return () => window.clearInterval(cooldownTimer)
  }, [bowCooldownRemaining, sideKickCooldownRemaining])

  useEffect(() => {
    if (!potionNotice) return

    const noticeTimer = window.setTimeout(() => {
      setPotionNotice(null)
    }, 2600)

    return () => window.clearTimeout(noticeTimer)
  }, [potionNotice])

  useEffect(() => {
    if (currentRoomId !== TRAINING_DOJO_ID || hasCompletedDojoTraining || isTransitioning) {
      setIsDojoAutoWalking(false)
      return
    }

    if (dojoCutsceneStep !== null) {
      setIsDojoAutoWalking(false)
      return
    }

    if (player.x === DOJO_CUTSCENE_PLAYER_TARGET.x && player.y === DOJO_CUTSCENE_PLAYER_TARGET.y) {
      setIsDojoAutoWalking(false)
      setDojoCutsceneStep(0)
      addMessage('The trainer waits for you.')
      return
    }

    setIsDojoAutoWalking(true)
    if (dojoAutoWalkTimer.current) {
      window.clearTimeout(dojoAutoWalkTimer.current)
    }

    dojoAutoWalkTimer.current = window.setTimeout(() => {
      setPlayer((current) => {
        const next = { ...current }
        if (current.x < DOJO_CUTSCENE_PLAYER_TARGET.x) next.x += 1
        if (current.x > DOJO_CUTSCENE_PLAYER_TARGET.x) next.x -= 1
        if (current.x === DOJO_CUTSCENE_PLAYER_TARGET.x && current.y < DOJO_CUTSCENE_PLAYER_TARGET.y) next.y += 1
        if (current.x === DOJO_CUTSCENE_PLAYER_TARGET.x && current.y > DOJO_CUTSCENE_PLAYER_TARGET.y) next.y -= 1
        return next
      })
      setPlayerAnimation({ mode: 'walk', frame: 0, expiresAt: Date.now() + PLAYER_DURATIONS.walk })
    }, 260)

    return () => {
      if (dojoAutoWalkTimer.current) {
        window.clearTimeout(dojoAutoWalkTimer.current)
        dojoAutoWalkTimer.current = null
      }
    }
  }, [currentRoomId, dojoCutsceneStep, hasCompletedDojoTraining, isTransitioning, player.x, player.y])

  useEffect(() => {
    if (currentRoomId !== DOJO_REWARD_ID || hasCatArmor || rewardDialogueStep !== null || isTransitioning) {
      return
    }

    setRewardDialogueStep(0)
    addMessage('The armor master waits for you.')
  }, [currentRoomId, hasCatArmor, isTransitioning, rewardDialogueStep])

  useEffect(() => {
    const moveDelay = getCatMoveDelay(currentRoomId)
    if (!moveDelay || isDead || isTransitioning || mode !== 'normal' || isRoomCleared(currentRoomId)) {
      return
    }

    const catMoveTimer = window.setInterval(() => {
      setRoomStates((previous) => {
        const currentMap = sanitizeRoomStateForWrite(previous[currentRoomId] ?? getInitialRoomMap(currentRoomId))
        if (!currentMap) return previous

        const cats = getCatPositions(currentMap)
        if (cats.length === 0) return previous

        const occupied = new Set(cats.map(getCatKey))
        const movedHits: Record<string, number> = {}
        let didMove = false

        cats.forEach((cat) => {
          const target = getBestCatStep(cat, currentMap, occupied)
          if (!target) return

          const oldKey = getCatKey(cat)
          const newKey = getCatKey(target)
          const currentHits = catHitsByRoom[currentRoomId]?.[oldKey] ?? 0
          currentMap[cat.y][cat.x] = '.'
          currentMap[target.y][target.x] = 'C'
          occupied.delete(oldKey)
          occupied.add(newKey)
          if (currentHits > 0) {
            movedHits[newKey] = currentHits
          }
          didMove = true
        })

        if (!didMove) return previous

        if (Object.keys(movedHits).length > 0 || Object.keys(catHitsByRoom[currentRoomId] ?? {}).length > 0) {
          setCatHitsByRoom((currentHitsByRoom) => ({
            ...currentHitsByRoom,
            [currentRoomId]: movedHits,
          }))
        }

        return {
          ...previous,
          [currentRoomId]: currentMap,
        }
      })
    }, moveDelay)

    return () => window.clearInterval(catMoveTimer)
  }, [catHitsByRoom, currentLevel, currentRoomId, hasLearnedDojoMoves, isDead, isTransitioning, mode, player])

  useEffect(() => {
    if (!canCatsActInRoom(currentRoomId) || isDead || isTransitioning || mode !== 'normal') {
      if (catAttackTimer.current) {
        window.clearTimeout(catAttackTimer.current)
        catAttackTimer.current = null
      }
      return
    }

    const adjacentCat = getCatPositions(roomState).find((cat) => isAdjacent(cat, player))
    if (!adjacentCat) {
      if (catAttackTimer.current) {
        window.clearTimeout(catAttackTimer.current)
        catAttackTimer.current = null
      }
      return
    }

    catAttackTimer.current = window.setTimeout(() => {
      const latestRoom = roomStates[currentRoomId] ?? getInitialRoomMap(currentRoomId)
      const stillAdjacent = getCatPositions(latestRoom).some((cat) => isAdjacent(cat, player))
      if (stillAdjacent) {
        damagePlayer()
      }
      catAttackTimer.current = null
    }, CAT_ATTACK_WINDUP_MS)

    return () => {
      if (catAttackTimer.current) {
        window.clearTimeout(catAttackTimer.current)
        catAttackTimer.current = null
      }
    }
  }, [currentLevel, currentRoomId, hasLearnedDojoMoves, isDead, isTransitioning, mode, player, roomState, roomStates, hasCatArmor])

  function getCatKey(position: Position) {
    return `${position.x},${position.y}`
  }

  function isLevelUnlocked(level: number) {
    return level === 1 || Boolean(unlockedLevels[level])
  }

  function getVisibleLevelMenuLevels(maxLevel = levelSelectMaxLevel) {
    return LEVEL_MENU_LEVELS.filter((level) => level <= maxLevel)
  }

  function getLevelStartRoom(level: number): RoomId | null {
    const roomId = LEVEL_START_ROOMS[level]
    return isValidRoomId(roomId) ? roomId : null
  }

  function getDefaultLevelSelection(maxLevel = levelSelectMaxLevel) {
    return getVisibleLevelMenuLevels(maxLevel).find((level) => isLevelUnlocked(level)) ?? 1
  }

  function markCurrentLevelCompleted() {
    if (currentLevel >= MAX_LEVELS) return
    setUnlockedLevels((previous) => {
      const nextLevel = currentLevel + 1
      if (previous[nextLevel]) {
        return previous
      }
      return {
        ...previous,
        [nextLevel]: true,
      }
    })
  }

  function enterLevelSelect() {
    const nextLevel = Math.min(currentLevel + 1, MAX_LEVELS)
    markCurrentLevelCompleted()
    setLevelSelectMaxLevel(MAX_LEVELS)
    setSelectedLevel(nextLevel)
    setShouldChooseRoomAfterLevelSelect(false)
    setRoomSelectLevel(null)
    setMode('levelSelect')
    addMessage(LEVEL_SELECT_DEFAULT_TEXT)
  }

  function getRoomOptionsForLevel(level: number) {
    return LEVEL_ROOM_OPTIONS[level] ?? []
  }

  function getActiveRoomSelectLevel() {
    return roomSelectLevel ?? currentLevel
  }

  function getRoomOptionsForCurrentLevel() {
    const activeLevel = getActiveRoomSelectLevel()
    return getRoomOptionsForLevel(activeLevel)
  }

  function isPastDojoTrainingRoom(level: number, roomId: RoomId) {
    if (level >= 3) {
      return true
    }

    const level2Rooms = LEVEL_ROOM_OPTIONS[2] ?? []
    const dojoTrainingIndex = level2Rooms.findIndex((option) => option.roomId === TRAINING_DOJO_ID)
    const targetRoomIndex = level2Rooms.findIndex((option) => option.roomId === roomId)

    return dojoTrainingIndex >= 0 && targetRoomIndex > dojoTrainingIndex
  }

  function isPastArmorMasterRoom(level: number, roomId: RoomId) {
    if (level >= 3) {
      return true
    }

    const level2Rooms = LEVEL_ROOM_OPTIONS[2] ?? []
    const armorMasterIndex = level2Rooms.findIndex((option) => option.roomId === DOJO_REWARD_ID)
    const targetRoomIndex = level2Rooms.findIndex((option) => option.roomId === roomId)

    return armorMasterIndex >= 0 && targetRoomIndex > armorMasterIndex
  }

  function enterRoomSelect() {
    setRoomSelectLevel(currentLevel)
    setShouldChooseRoomAfterLevelSelect(false)
    const roomOptions = getRoomOptionsForLevel(currentLevel)
    const currentRoomIndex = roomOptions.findIndex((option) => option.roomId === currentRoomId)
    setSelectedRoomOption(currentRoomIndex >= 0 ? currentRoomIndex : 0)
    setMode('roomSelect')
  }

  function enterRoomSelectForLevel(level: number) {
    const roomOptions = getRoomOptionsForLevel(level)
    if (roomOptions.length === 0) {
      addMessage('This level does not have rooms yet.')
      return
    }

    setRoomSelectLevel(level)
    setSelectedRoomOption(0)
    setShouldChooseRoomAfterLevelSelect(false)
    setMode('roomSelect')
    addMessage(`Choose a room in Level ${level}.`)
  }

  function moveLevelSelection(delta: number) {
    if (delta === 0) return
    let next = selectedLevel + delta
    while (next >= 1 && next <= levelSelectMaxLevel) {
      if (isLevelUnlocked(next)) {
        setSelectedLevel(next)
        return
      }
      next += delta
    }
  }

  function startSelectedLevel() {
    if (!isLevelUnlocked(selectedLevel)) {
      addMessage(`Level ${selectedLevel} is locked.`)
      return
    }

    const targetRoom = getLevelStartRoom(selectedLevel)
    if (!isValidRoomId(targetRoom)) {
      addMessage('This level is not available yet.')
      return
    }

    if (roomTransitionTimer.current) {
      window.clearTimeout(roomTransitionTimer.current)
      roomTransitionTimer.current = null
    }

    const targetStart = getRoomStartPosition(targetRoom)
    setRoomCatDefaults(targetRoom)
    if (isPastDojoTrainingRoom(selectedLevel, targetRoom)) {
      setHasCompletedDojoTraining(true)
      setHasLearnedDojoMoves(true)
      setDojoCutsceneStep(null)
      setIsDojoAutoWalking(false)
    }
    if (isPastArmorMasterRoom(selectedLevel, targetRoom)) {
      setHasCatArmor(true)
      setEquippedArmor((current) => current ?? 'cat')
    }
    setRoomStates((previous) => {
      if (previous[targetRoom]) return previous
      return {
        ...previous,
        [targetRoom]: getInitialRoomMap(targetRoom),
      }
    })
    setCurrentRoomId(targetRoom)
    setPlayer(targetStart)
    setCurrentLevel(selectedLevel)
    setMode('normal')
    setRoomSelectLevel(null)
    setShouldChooseRoomAfterLevelSelect(false)
    setTransitionEntrance(null)
    setIsTransitioning(false)
    setTransitionOffsetPx(0)
    setMovingSpecialBlock(null)
    if (movingSpecialBlockTimer.current) {
      window.clearTimeout(movingSpecialBlockTimer.current)
      movingSpecialBlockTimer.current = null
    }

    addMessage(`Entering Level ${selectedLevel}.`)
    spawnParticles('spark', targetStart.x, targetStart.y, 12)
  }

  function moveRoomSelection(delta: number) {
    if (delta === 0) return

    const roomOptions = getRoomOptionsForCurrentLevel()
    if (roomOptions.length === 0) return

    setSelectedRoomOption((previous) => {
      const next = previous + delta
      if (next < 0) return roomOptions.length - 1
      if (next >= roomOptions.length) return 0
      return next
    })
  }

  function startSelectedRoom() {
    const targetLevel = getActiveRoomSelectLevel()
    const roomOptions = getRoomOptionsForCurrentLevel()
    const selectedRoom = roomOptions[selectedRoomOption] ?? roomOptions[0]
    if (!selectedRoom) {
      addMessage('No rooms are available for this level.')
      setMode('normal')
      return
    }

    if (roomTransitionTimer.current) {
      window.clearTimeout(roomTransitionTimer.current)
      roomTransitionTimer.current = null
    }

    const targetStart = getRoomStartPosition(selectedRoom.roomId)
    if (isDojoPathRoom(selectedRoom.roomId) || isPastDojoTrainingRoom(targetLevel, selectedRoom.roomId)) {
      setHasCompletedDojoTraining(true)
      setHasLearnedDojoMoves(true)
      setDojoCutsceneStep(null)
      setIsDojoAutoWalking(false)
    }
    if (isPastArmorMasterRoom(targetLevel, selectedRoom.roomId)) {
      setHasCatArmor(true)
      setEquippedArmor((current) => current ?? 'cat')
    }
    setRoomCatDefaults(selectedRoom.roomId)
    setRoomStates((previous) => {
      if (previous[selectedRoom.roomId]) return previous
      return {
        ...previous,
        [selectedRoom.roomId]: getInitialRoomMap(selectedRoom.roomId),
      }
    })
    setCurrentLevel(targetLevel)
    setCurrentRoomId(selectedRoom.roomId)
    setPlayer(targetStart)
    setMode('normal')
    setRoomSelectLevel(null)
    setShouldChooseRoomAfterLevelSelect(false)
    setTransitionEntrance(null)
    setIsTransitioning(false)
    setTransitionOffsetPx(0)
    setMovingSpecialBlock(null)
    if (movingSpecialBlockTimer.current) {
      window.clearTimeout(movingSpecialBlockTimer.current)
      movingSpecialBlockTimer.current = null
    }

    addMessage(`Skipped to Level ${targetLevel} ${selectedRoom.label}.`)
    spawnParticles('spark', targetStart.x, targetStart.y, 12)
  }

  function handleLevelSelectKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault()
      setMode('normal')
      setShouldChooseRoomAfterLevelSelect(false)
      addMessage('Back to NORMAL mode.')
      return
    }

    const key = event.key.toLowerCase()

    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft' || key === 'k' || key === 'h') {
      event.preventDefault()
      moveLevelSelection(-1)
      return
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowRight' || key === 'j' || key === 'l') {
      event.preventDefault()
      moveLevelSelection(1)
      return
    }

    if (event.key === 'Enter') {
      event.preventDefault()
      if (shouldChooseRoomAfterLevelSelect) {
        enterRoomSelectForLevel(selectedLevel)
        return
      }

      startSelectedLevel()
    }
  }

  function handleRoomSelectKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault()
      setMode('normal')
      setRoomSelectLevel(null)
      addMessage('Back to NORMAL mode.')
      return
    }

    const key = event.key.toLowerCase()

    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft' || key === 'k' || key === 'h') {
      event.preventDefault()
      moveRoomSelection(-1)
      return
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowRight' || key === 'j' || key === 'l') {
      event.preventDefault()
      moveRoomSelection(1)
      return
    }

    if (event.key === 'Enter') {
      event.preventDefault()
      startSelectedRoom()
    }
  }

  function advanceDojoCutscene() {
    if (dojoCutsceneStep === null) return

    const nextStep = dojoCutsceneStep + 1
    if (nextStep >= DOJO_DIALOGUE.length) {
      setDojoCutsceneStep(null)
      setHasCompletedDojoTraining(true)
      setHasLearnedDojoMoves(true)
      addMessage('Training complete. Side kick and dash unlocked.')
      return
    }

    setDojoCutsceneStep(nextStep)
  }

  function advanceRewardDialogue() {
    if (rewardDialogueStep === null) return

    const nextStep = rewardDialogueStep + 1
    if (nextStep >= REWARD_DIALOGUE.length) {
      setRewardDialogueStep(null)
      setHasCatArmor(true)
      setEquippedArmor('cat')
      setHeartPotions((current) => current + 1)
      setPotionNotice('+ 1 heart potion')
      addMessage('Armor equipped. You got a heart potion.')
      return
    }

    setRewardDialogueStep(nextStep)
  }

  function applyCommandEffects(result: ReturnType<typeof runCommand>) {
    if (!result.effects?.length) {
      return false
    }

    let shouldOpenLevelSelect = false
    let shouldOpenRoomSelect = false
    let nextLevelSelectLevel: number | null = null
    const commandUnlockedLevels = new Set<number>()

    result.effects.forEach((effect) => {
      if (effect.type === 'unlockLevel') {
        const levelToUnlock = effect.level
        if (!Number.isInteger(levelToUnlock) || levelToUnlock < 2 || levelToUnlock > MAX_LEVELS) {
          return
        }

        setUnlockedLevels((previous) => {
          if (previous[levelToUnlock]) return previous
          return {
            ...previous,
            [levelToUnlock]: true,
          }
        })
        commandUnlockedLevels.add(levelToUnlock)
      }

      if (effect.type === 'unlockLevels') {
        const levelsToUnlock = effect.levels.filter(
          (level) => Number.isInteger(level) && level >= 2 && level <= MAX_LEVELS,
        )
        if (levelsToUnlock.length === 0) {
          return
        }

        levelsToUnlock.forEach((level) => commandUnlockedLevels.add(level))
        setUnlockedLevels((previous) => {
          const next = { ...previous }
          levelsToUnlock.forEach((level) => {
            next[level] = true
          })
          return next
        })
      }

      if (effect.type === 'openLevelSelect') {
        shouldOpenLevelSelect = true
        if (typeof effect.selectedLevel === 'number' && Number.isInteger(effect.selectedLevel)) {
          nextLevelSelectLevel = effect.selectedLevel
        }
      }

      if (effect.type === 'openRoomSelect') {
        shouldOpenRoomSelect = true
      }
    })

    if (shouldOpenRoomSelect) {
      enterRoomSelect()
      return true
    }

    if (shouldOpenLevelSelect) {
      setMode('levelSelect')
      setShouldChooseRoomAfterLevelSelect(true)
      setRoomSelectLevel(null)
      setLevelSelectMaxLevel(MAX_LEVELS)
      const fallbackLevel = getDefaultLevelSelection(MAX_LEVELS)
      const resolvedLevel = nextLevelSelectLevel ?? fallbackLevel
      const isResolvedLevelUnlocked = isLevelUnlocked(resolvedLevel) || commandUnlockedLevels.has(resolvedLevel)
      setSelectedLevel(isResolvedLevelUnlocked ? resolvedLevel : fallbackLevel)
      return true
    }

    return false
  }

  function isCatDefeated(position: Position, roomId: RoomId = currentRoomId) {
    return Boolean(defeatedCatsByRoom[roomId]?.[getCatKey(position)])
  }

  function getCatHits(position: Position, roomId: RoomId = currentRoomId) {
    return catHitsByRoom[roomId]?.[getCatKey(position)] ?? 0
  }

  function setRoomCatDefaults(nextRoomId: RoomId) {
    setCatHitsByRoom((previous) => ({
      ...previous,
      [nextRoomId]: previous[nextRoomId] ?? {},
    }))
    setDefeatedCatsByRoom((previous) => ({
      ...previous,
      [nextRoomId]: previous[nextRoomId] ?? {},
    }))
  }

  function isSamePosition(left: Position, right: Position) {
    return left.x === right.x && left.y === right.y
  }

  function isChallengeRoom(roomId: RoomId = currentRoomId) {
    return Boolean(DOJO_CHALLENGE_SPEEDS[roomId])
  }

  function isDojoChallengeRewardlessRoom(roomId: RoomId = currentRoomId) {
    return (
      roomId === DOJO_CHALLENGE_ID ||
      roomId === DOJO_HARD_CHALLENGE_ID ||
      roomId === DOJO_FAST_CHALLENGE_ID ||
      roomId === DOJO_GAUNTLET_ID
    )
  }

  function canCatsActInRoom(roomId: RoomId = currentRoomId) {
    return hasLearnedDojoMoves && isPastDojoTrainingRoom(currentLevel, roomId)
  }

  function getCatMoveDelay(roomId: RoomId = currentRoomId) {
    if (!canCatsActInRoom(roomId)) {
      return null
    }

    return DOJO_CHALLENGE_SPEEDS[roomId] ?? 1000
  }

  function isDojoPathRoom(roomId: RoomId) {
    return roomId === TRAINING_DOJO_ID || roomId === DOJO_REWARD_ID || roomId === DOJO_FINAL_REWARD_ID || isChallengeRoom(roomId) || isLevel3Room(roomId) || isLevel4Room(roomId) || isLevel5Room(roomId)
  }

  function isLevel3Room(roomId: RoomId = currentRoomId) {
    return (
      roomId === ROOM1_LEVEL3_ID ||
      roomId === ROOM2_LEVEL3_ID ||
      roomId === ROOM3_LEVEL3_ID ||
      roomId === ROOM4_LEVEL3_ID ||
      roomId === ROOM5_LEVEL3_ID ||
      roomId === ROOM6_LEVEL3_ID
    )
  }

  function isLevel4Room(roomId: RoomId = currentRoomId) {
    return roomId === ROOM1_LEVEL4_ID || roomId === ROOM2_LEVEL4_ID || roomId === ROOM3_LEVEL4_ID || roomId === ROOM4_LEVEL4_ID
  }

  function isLevel5Room(roomId: RoomId = currentRoomId) {
    return roomId === ROOM1_LEVEL5_ID || roomId === ROOM2_LEVEL5_ID || roomId === ROOM3_LEVEL5_ID
  }

  function isRoom2Level5BottomLeftCat(position: Position) {
    return (
      currentRoomId === ROOM2_LEVEL5_ID &&
      position.y >= ROOM2_LEVEL5_BOTTOM_LEFT_MIN_Y &&
      position.x <= ROOM2_LEVEL5_BOTTOM_LEFT_MAX_X
    )
  }

  function findRoomSourceMarker(roomId: RoomId, marker: string) {
    const roomTemplate = getRoomTemplate(roomId)
    for (let y = 0; y < roomTemplate.source.length; y += 1) {
      const x = roomTemplate.source[y].indexOf(marker)
      if (x >= 0) {
        return { x, y }
      }
    }
    return null
  }

  function getLevel3TeleporterDestination(roomId: RoomId, position: Position): TeleporterDestinationTransition | null {
    const tile = getTileAt(roomStates[roomId] ?? getInitialRoomMap(roomId), position.x, position.y)
    const room1Destinations: Record<string, string> = {
      '1': '!',
      '2': 'O',
      '3': '-',
      '4': '$',
      '5': '%',
      '6': '^',
      '7': '&',
      '8': '*',
      '9': '(',
    }
    const room2Destinations: Record<string, string> = {
      '1': '!',
      '2': 'O',
    }

    if (roomId === ROOM1_LEVEL3_ID && tile === 'T') {
      return {
        targetRoom: ROOM2_LEVEL3_ID,
        targetEntrance: getRoomStartPosition(ROOM2_LEVEL3_ID),
        direction: 'right',
      }
    }

    if (roomId === ROOM2_LEVEL3_ID && tile === 'T') {
      return {
        targetRoom: ROOM3_LEVEL4_ID,
        targetEntrance: getRoomStartPosition(ROOM3_LEVEL4_ID),
        direction: 'right',
      }
    }

    if (roomId === ROOM3_LEVEL3_ID && tile === 'T') {
      return {
        targetRoom: ROOM4_LEVEL3_ID,
        targetEntrance: getRoomStartPosition(ROOM4_LEVEL3_ID),
        direction: 'right',
      }
    }

    if (roomId === ROOM4_LEVEL3_ID && tile === 'T') {
      return {
        targetRoom: ROOM5_LEVEL3_ID,
        targetEntrance: getRoomStartPosition(ROOM5_LEVEL3_ID),
        direction: 'right',
      }
    }

    if (roomId === ROOM5_LEVEL3_ID && tile === 'T') {
      return {
        targetRoom: ROOM6_LEVEL3_ID,
        targetEntrance: getRoomStartPosition(ROOM6_LEVEL3_ID),
        direction: 'right',
      }
    }

    if (roomId === ROOM1_LEVEL4_ID && tile === 'T') {
      return {
        targetRoom: ROOM2_LEVEL4_ID,
        targetEntrance: getRoomStartPosition(ROOM2_LEVEL4_ID),
        direction: 'right',
      }
    }

    if (roomId === ROOM2_LEVEL4_ID && tile === 'T') {
      return {
        targetRoom: ROOM3_LEVEL4_ID,
        targetEntrance: getRoomStartPosition(ROOM3_LEVEL4_ID),
        direction: 'right',
      }
    }

    if (roomId === ROOM3_LEVEL4_ID && tile === 'T') {
      return {
        targetRoom: ROOM4_LEVEL4_ID,
        targetEntrance: getRoomStartPosition(ROOM4_LEVEL4_ID),
        direction: 'right',
      }
    }

    if (roomId === ROOM1_LEVEL5_ID && tile === 'T') {
      return {
        targetRoom: ROOM2_LEVEL5_ID,
        targetEntrance: getRoomStartPosition(ROOM2_LEVEL5_ID),
        direction: 'right',
      }
    }

    if (roomId === ROOM2_LEVEL5_ID && tile === 'T') {
      return {
        targetRoom: ROOM3_LEVEL5_ID,
        targetEntrance: getRoomStartPosition(ROOM3_LEVEL5_ID),
        direction: 'right',
      }
    }

    const destinationMarker = roomId === ROOM1_LEVEL3_ID
      ? room1Destinations[tile]
      : roomId === ROOM2_LEVEL3_ID
        ? room2Destinations[tile]
        : undefined

    if (!destinationMarker) {
      return null
    }

    const targetEntrance = findRoomSourceMarker(roomId, destinationMarker)
    if (!targetEntrance) {
      return null
    }

    return {
      targetRoom: roomId,
      targetEntrance,
      direction: 'right',
    }
  }

  function isLevel3TeleporterAt(roomId: RoomId = currentRoomId, position: Position) {
    return Boolean((isLevel3Room(roomId) || isLevel4Room(roomId) || isLevel5Room(roomId)) && getLevel3TeleporterDestination(roomId, position))
  }

  function getCatPositions(mapState: ReturnType<typeof getInitialRoomMap>) {
    const positions: Position[] = []
    mapState.forEach((row, y) => {
      row.forEach((tile, x) => {
        if (tile === 'C') {
          positions.push({ x, y })
        }
      })
    })
    return positions
  }

  function isRoomCleared(roomId: RoomId = currentRoomId) {
    const sourceMap = roomStates[roomId] ?? getInitialRoomMap(roomId)
    return getCatPositions(sourceMap).length === 0
  }

  function isChallengeTeleporterAt(roomId: RoomId = currentRoomId, position: Position) {
    if (!isChallengeRoom(roomId) || !isValidPosition(position)) {
      return false
    }

    const roomTemplate = getRoomTemplate(roomId)
    const challengeTeleporter = roomTemplate.teleporterPositions.T6
    return Boolean(challengeTeleporter && isSamePosition(position, challengeTeleporter))
  }

  function isChallengeTeleporterReady(roomId: RoomId = currentRoomId) {
    return isChallengeRoom(roomId) && isRoomCleared(roomId)
  }

  function isRewardTeleporterAt(roomId: RoomId = currentRoomId, position: Position) {
    return (
      (roomId === DOJO_REWARD_ID && isValidPosition(position) && isSamePosition(position, DOJO_REWARD_RETURN_TELEPORTER)) ||
      (roomId === DOJO_FINAL_REWARD_ID && isValidPosition(position) && isSamePosition(position, DOJO_FINAL_REWARD_TELEPORTER))
    )
  }

  function isFinalRewardLevelTeleporter(roomId: RoomId = currentRoomId, position: Position) {
    return roomId === DOJO_FINAL_REWARD_ID && isValidPosition(position) && isSamePosition(position, DOJO_FINAL_REWARD_TELEPORTER)
  }

  function getHeartStates() {
    return Array.from({ length: DOJO_MAX_HEALTH }, (_, index) => {
      const remaining = playerHealth - index
      if (remaining >= 1) return 'full'
      if (remaining >= 0.5) return 'half'
      return 'empty'
    })
  }

  function getBestCatStep(cat: Position, mapState: ReturnType<typeof getInitialRoomMap>, occupied: Set<string>) {
    const candidates: Position[] = [
      { x: cat.x + Math.sign(player.x - cat.x), y: cat.y },
      { x: cat.x, y: cat.y + Math.sign(player.y - cat.y) },
      { x: cat.x - Math.sign(player.x - cat.x), y: cat.y },
      { x: cat.x, y: cat.y - Math.sign(player.y - cat.y) },
    ]

    const validCandidates = candidates.filter((candidate) => {
      if (candidate.x === cat.x && candidate.y === cat.y) return false
      if (isSamePosition(candidate, player)) return false
      if (occupied.has(getCatKey(candidate))) return false
      return getTileAt(mapState, candidate.x, candidate.y) === '.'
    })

    if (validCandidates.length === 0) {
      return null
    }

    return validCandidates.sort((left, right) => {
      const leftDistance = Math.abs(left.x - player.x) + Math.abs(left.y - player.y)
      const rightDistance = Math.abs(right.x - player.x) + Math.abs(right.y - player.y)
      return leftDistance - rightDistance
    })[0]
  }

  function damagePlayer() {
    const damage = equippedArmor === 'cat' && hasCatArmor ? 0.5 : 1
    setIsDamageFlashActive(true)
    if (damageFlashTimer.current) {
      window.clearTimeout(damageFlashTimer.current)
    }
    damageFlashTimer.current = window.setTimeout(() => {
      setIsDamageFlashActive(false)
      damageFlashTimer.current = null
    }, 500)
    setPlayerHealth((current) => {
      const nextHealth = Math.max(0, current - damage)
      if (nextHealth <= 0) {
        setIsDead(true)
        addMessage('The cat knocks you down.')
      } else {
        addMessage(equippedArmor === 'cat' && hasCatArmor ? 'The armor softens the cat strike.' : 'The cat strikes you.')
      }
      return nextHealth
    })
    setPlayerAnimation({ mode: 'bump', frame: 0, expiresAt: Date.now() + PLAYER_DURATIONS.bump })
    spawnParticles('debris', player.x, player.y, 5)
  }

  function useHeartPotion() {
    if (heartPotions <= 0) {
      addMessage('You do not have a heart potion.')
      return false
    }

    if (playerHealth >= DOJO_MAX_HEALTH) {
      addMessage('Your hearts are already full.')
      return false
    }

    setHeartPotions((current) => Math.max(0, current - 1))
    setPlayerHealth((current) => Math.min(DOJO_MAX_HEALTH, current + 1))
    addMessage('You drink a heart potion.')
    spawnParticles('glow', player.x, player.y, 8)
    return true
  }

  function moveInventorySelection(delta: number) {
    if (showGearDetails) {
      setGearInfoMessage(null)
      const gearItemCount = 3
      setSelectedGearItem((current) => {
        const next = current + delta
        if (next < 0) return gearItemCount - 1
        if (next >= gearItemCount) return 0
        return next
      })
      return
    }

    setGearInfoMessage(null)
    const inventoryItemCount = 3
    setSelectedInventoryItem((current) => {
      const next = current + delta
      if (next < 0) return inventoryItemCount - 1
      if (next >= inventoryItemCount) return 0
      return next
    })
  }

  function showSelectedGearInfo() {
    if (!showGearDetails) return

    if (selectedGearItem === 0) {
      setGearInfoMessage('Cat armor: cat hits only deal half a heart.')
      return
    }

    if (selectedGearItem === 1) {
      setGearInfoMessage('Quickdraw armor: side kick and bow cooldowns are faster.')
      return
    }

    setGearInfoMessage('Bow: attack cats from up to four tiles away.')
  }

  function useSelectedInventoryItem() {
    if (showGearDetails) {
      if (selectedGearItem === 0) {
        if (!hasCatArmor) {
          addMessage('You do not have cat armor yet.')
          return
        }
        setEquippedArmor('cat')
        addMessage('Cat armor equipped.')
        return
      }

      if (selectedGearItem === 1) {
        if (!hasQuickdrawArmor) {
          addMessage(`You do not have ${QUICKDRAW_ARMOR_NAME} yet.`)
          return
        }
        setEquippedArmor('quickdraw')
        addMessage(`${QUICKDRAW_ARMOR_NAME} equipped.`)
        return
      }

      if (!hasBow) {
        addMessage('You do not have a bow yet.')
        return
      }
      setEquippedWeapon('bow')
      addMessage('Bow equipped.')
      return
    }

    if (selectedInventoryItem === 0) {
      useHeartPotion()
      return
    }

    if (selectedInventoryItem === 2) {
      setShowGearDetails(true)
      setGearInfoMessage(null)
      setSelectedGearItem(0)
      return
    }

    if (hasQuickdrawArmor) {
      setEquippedArmor('quickdraw')
      addMessage(`${QUICKDRAW_ARMOR_NAME} equipped.`)
      return
    }

    if (hasCatArmor) {
      setEquippedArmor('cat')
      addMessage('Cat armor equipped.')
      return
    }

    addMessage('You do not have cat armor yet.')
  }

  function moveShopSelection(delta: number) {
    const shopItemCount = 2
    setSelectedShopItem((current) => {
      const next = current + delta
      if (next < 0) return shopItemCount - 1
      if (next >= shopItemCount) return 0
      return next
    })
  }

  function buySelectedShopItem() {
    const isBow = selectedShopItem === 0
    const cost = isBow ? 15 : 3

    if (isBow && hasBow) {
      setShopMessage('The bow is out of stock.')
      addMessage('The bow is out of stock.')
      return
    }

    if (goldCoins < cost) {
      setShopMessage('You do not have enough gold coins.')
      addMessage('You do not have enough gold coins.')
      return
    }

    setGoldCoins((current) => Math.max(0, current - cost))
    if (isBow) {
      setHasBow(true)
      setEquippedWeapon('bow')
      setShopMessage('You bought the bow.')
      addMessage('You bought the bow.')
      return
    }

    setHeartPotions((current) => current + 1)
    setPotionNotice('+ 1 heart potion')
    setShopMessage('You bought a heart potion.')
    addMessage('You bought a heart potion.')
  }

  function getSideKickTarget() {
    const directions: Position[] = [
      { x: lastMoveDirection.x, y: lastMoveDirection.y },
      { x: 0, y: -1 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
      { x: -1, y: 0 },
    ].filter((direction, index, allDirections) =>
      (direction.x !== 0 || direction.y !== 0) &&
      allDirections.findIndex((candidate) => candidate.x === direction.x && candidate.y === direction.y) === index,
    )

    for (const direction of directions) {
      const targets = [
        { x: player.x + direction.x, y: player.y + direction.y },
        { x: player.x + direction.x * 2, y: player.y + direction.y * 2 },
      ]
      const target = targets.find((candidate) => getTileAt(roomState, candidate.x, candidate.y) === 'C' && !isCatDefeated(candidate))
      if (target) {
        return target
      }
    }

    return null
  }

  function createArrowShot(path: Position[]) {
    const safePath = path.length > 1 ? path : [player, { x: player.x + lastMoveDirection.x, y: player.y + lastMoveDirection.y }]
    arrowShotId.current += 1
    const nextShot: ArrowShot = {
      id: arrowShotId.current,
      x: safePath[0].x,
      y: safePath[0].y,
      path: safePath,
    }

    setArrowShots((current) => [...current.slice(-3), nextShot])
    window.setTimeout(() => {
      setArrowShots((current) => current.filter((shot) => shot.id !== nextShot.id))
    }, 520)
  }

  function isBowBlockedTile(tile: string) {
    return tile === '#' || tile === 'D' || tile === 'S' || tile === 'A' || tile === 'W' || tile === 'B' || tile === 'E'
  }

  function getStraightBowPath(target: Position) {
    const dx = Math.sign(target.x - player.x)
    const dy = Math.sign(target.y - player.y)
    const distance = Math.abs(target.x - player.x) + Math.abs(target.y - player.y)
    if (distance <= 0 || distance > BOW_RANGE) return null

    const path = [player]
    for (let step = 1; step <= distance; step += 1) {
      const candidate = {
        x: player.x + dx * step,
        y: player.y + dy * step,
      }
      const tile = getTileAt(roomState, candidate.x, candidate.y)
      if (step < distance && isBowBlockedTile(tile)) return null
      path.push(candidate)
    }

    return path
  }

  function getBentBowPath(target: Position) {
    const deltaX = target.x - player.x
    const deltaY = target.y - player.y
    const distance = Math.abs(deltaX) + Math.abs(deltaY)
    if (distance <= 0 || distance > BOW_RANGE || deltaX === 0 || deltaY === 0) return null

    const horizontalFirst = [
      ...Array.from({ length: Math.abs(deltaX) }, (_, index) => ({
        x: player.x + Math.sign(deltaX) * (index + 1),
        y: player.y,
      })),
      ...Array.from({ length: Math.abs(deltaY) }, (_, index) => ({
        x: target.x,
        y: player.y + Math.sign(deltaY) * (index + 1),
      })),
    ]
    const verticalFirst = [
      ...Array.from({ length: Math.abs(deltaY) }, (_, index) => ({
        x: player.x,
        y: player.y + Math.sign(deltaY) * (index + 1),
      })),
      ...Array.from({ length: Math.abs(deltaX) }, (_, index) => ({
        x: player.x + Math.sign(deltaX) * (index + 1),
        y: target.y,
      })),
    ]
    const orderedPaths = Math.abs(deltaY) >= Math.abs(deltaX)
      ? [verticalFirst, horizontalFirst]
      : [horizontalFirst, verticalFirst]

    for (const pathWithoutStart of orderedPaths) {
      const blocked = pathWithoutStart.some((position, index) => {
        const tile = getTileAt(roomState, position.x, position.y)
        return index < pathWithoutStart.length - 1 && isBowBlockedTile(tile)
      })
      if (!blocked) return [player, ...pathWithoutStart]
    }

    return null
  }

  function getBowTarget() {
    const directions: Position[] = [
      { x: 0, y: -1 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
      { x: -1, y: 0 },
    ]

    for (const direction of directions) {
      for (let distance = 1; distance <= BOW_RANGE; distance += 1) {
        const candidate = {
          x: player.x + direction.x * distance,
          y: player.y + direction.y * distance,
        }
        const tile = getTileAt(roomState, candidate.x, candidate.y)
        if (tile === 'C' && !isCatDefeated(candidate)) {
          return { target: candidate, path: getStraightBowPath(candidate) ?? [player, candidate] }
        }
        if (isBowBlockedTile(tile)) {
          break
        }
      }
    }

    const cats = getCatPositions(roomState)
      .filter((cat) => !isCatDefeated(cat))
      .map((cat) => ({
        target: cat,
        path: getBentBowPath(cat),
        distance: Math.abs(cat.x - player.x) + Math.abs(cat.y - player.y),
      }))
      .filter((candidate): candidate is { target: Position; path: Position[]; distance: number } =>
        candidate.path !== null,
      )
      .sort((left, right) => left.distance - right.distance)

    if (cats.length > 0) {
      return { target: cats[0].target, path: cats[0].path }
    }

    return null
  }

  function useBow() {
    if (!hasBow) {
      addMessage('You do not have a bow yet.')
      return
    }

    const currentTime = Date.now()
    if (currentTime < bowReadyAt) {
      addMessage('Bow is cooling down.')
      return
    }

    const bowTarget = getBowTarget()
    const path = bowTarget?.path ?? [player, { x: player.x + lastMoveDirection.x, y: player.y + lastMoveDirection.y }]
    createArrowShot(path)
    setBowReadyAt(currentTime + activeBowCooldownMs)
    setNowMs(currentTime)
    setPlayerAnimation({ mode: 'attack', frame: 0, expiresAt: currentTime + PLAYER_DURATIONS.attack })

    if (!bowTarget) {
      addMessage('No enemy is in bow range.')
      return
    }

    spawnParticles('spark', bowTarget.target.x, bowTarget.target.y, 8)
    attackTile(bowTarget.target)
  }

  function useSideKick() {
    if (!hasLearnedDojoMoves) {
      addMessage('You have not learned the side kick yet.')
      return
    }

    const currentTime = Date.now()
    if (currentTime < sideKickReadyAt) {
      addMessage('Side kick is cooling down.')
      return
    }

    const target = getSideKickTarget()
    if (!target) {
      addMessage('No enemy is in side kick range.')
      setSideKickReadyAt(currentTime + activeSideKickCooldownMs)
      setNowMs(currentTime)
      return
    }

    setSideKickReadyAt(currentTime + activeSideKickCooldownMs)
    setNowMs(currentTime)
    setPlayerAnimation({ mode: 'attack', frame: 0, expiresAt: currentTime + PLAYER_DURATIONS.attack })
    spawnParticles('spark', target.x, target.y, 8)
    attackTile(target)
  }

  function getDashPath() {
    if (!hasLearnedDojoMoves || (lastMoveDirection.x === 0 && lastMoveDirection.y === 0)) {
      return null
    }

    return [
      { x: player.x + lastMoveDirection.x, y: player.y + lastMoveDirection.y },
      { x: player.x + lastMoveDirection.x * 2, y: player.y + lastMoveDirection.y * 2 },
    ]
  }

  function isDashBlocked(position: Position) {
    const tile = getTileAt(roomState, position.x, position.y)
    if (tile === '#') return true
    if (tile === 'S') return true
    if (tile === 'A') return true
    if (tile === 'W') return true
    if (tile === 'E') return true
    if (tile === 'D' && isDoorLocked(currentRoomId, position)) return true
    if (tile === 'C' && !isCatDefeated(position)) return true
    return false
  }

  function useDash() {
    if (!hasLearnedDojoMoves) {
      addMessage('You have not learned the dash yet.')
      return
    }

    const dashPath = getDashPath()
    if (!dashPath) {
      addMessage('Move first, then press Space to dash.')
      return
    }

    const [firstStep, secondStep] = dashPath
    const firstStepBlocked = isDashBlocked(firstStep)
    const secondStepTile = getTileAt(roomState, secondStep.x, secondStep.y)
    const secondStepBlocked = isDashBlocked(secondStep)

    if (!firstStepBlocked && secondStepTile === '#') {
      setPlayer(firstStep)
      addMessage('You crash into the wall.')
      setPlayerAnimation({ mode: 'bump', frame: 0, expiresAt: Date.now() + PLAYER_DURATIONS.bump })
      spawnParticles('debris', secondStep.x, secondStep.y, 7)
      return
    }

    if (firstStepBlocked || secondStepBlocked) {
      addMessage('Dash blocked.')
      setPlayerAnimation({ mode: 'bump', frame: 0, expiresAt: Date.now() + PLAYER_DURATIONS.bump })
      spawnParticles('debris', player.x, player.y, 5)
      return
    }

    const landing = secondStep
    const landingTile = getTileAt(roomState, landing.x, landing.y)

    const level3DashDestination = getLevel3TeleporterDestination(currentRoomId, landing)
    if (isTeleporterDestination(level3DashDestination)) {
      startRoomTransition(level3DashDestination)
      return
    }

    if (landingTile === 'T') {
      if (isChallengeTeleporterAt(currentRoomId, landing) && !isChallengeTeleporterReady(currentRoomId)) {
        addMessage('Defeat all the cats to unlock this teleporter.')
        return
      }

      if (isFinalRewardLevelTeleporter(currentRoomId, landing)) {
        enterLevelSelect()
        return
      }

      if (isRoom4Level4LevelSelectTeleporter(currentRoomId, landing)) {
        enterLevelSelect()
        return
      }

      const destination = getTeleporterDestination(currentRoomId, landing)
      if (isTeleporterDestination(destination)) {
        startRoomTransition(destination)
      } else if (isRoom6LevelSelectTeleporter(currentRoomId, landing)) {
        enterLevelSelect()
      } else {
        addMessage('This teleporter is not active yet.')
      }
      return
    }

    if (landingTile === 'K') {
      const nextRoomState = cloneRoomMap(roomState)
      if (consumeKey(nextRoomState, landing)) {
        placeWallAfterKey(nextRoomState)
        setRoomState(nextRoomState)
        setKeyCount((current) => current + 1)
        addMessage('You dash onto the key.')
      }
    }

    applyPlayerMove(landing, { ...lastMoveDirection, isRun: true })
  }

  function isMainDoorPosition(roomId: RoomId = currentRoomId, position?: Position) {
    if (position) {
      return isSamePosition(position, getDoorPosition(roomId))
    }
    return isSamePosition(activeDoorPosition, getDoorPosition(roomId))
  }

  function getRoomStateForDoorChecks(roomId: RoomId = currentRoomId) {
    if (!isValidRoomId(roomId)) {
      return roomState
    }

    return roomStates[roomId] ?? getInitialRoomMap(roomId)
  }

  function isMainDoorUnlocked(roomId: RoomId = currentRoomId) {
    if (!isValidRoomId(roomId)) {
      return false
    }

    const doorPosition = getDoorPosition(roomId)
    const sourceMap = getRoomStateForDoorChecks(roomId)
    const tile = getTileAt(sourceMap, doorPosition.x, doorPosition.y)
    return tile !== 'D'
  }

  function isDoorLocked(roomId: RoomId = currentRoomId, position: Position) {
    const sourceMap = getRoomStateForDoorChecks(roomId)
    const tile = getTileAt(sourceMap, position.x, position.y)
    if (tile !== 'D') {
      return false
    }

    return !isMainDoorPosition(roomId, position) || !isMainDoorUnlocked(roomId)
  }

  function isRoom2Level3LeftUnlockDoor(roomId: RoomId, position: Position) {
    return (
      roomId === ROOM2_LEVEL3_ID &&
      position.x === ROOM2_LEVEL3_LEFT_UNLOCK_DOOR.x &&
      position.y === ROOM2_LEVEL3_LEFT_UNLOCK_DOOR.y
    )
  }

  function canUnlockDoorFromCurrentSide(roomId: RoomId, position: Position) {
    if (!isRoom2Level3LeftUnlockDoor(roomId, position)) {
      return true
    }

    return player.x === position.x - 1 && player.y === position.y
  }

  function getLockedAdjacentDoorPosition(roomId: RoomId = currentRoomId) {
    const sourceRoomState = getRoomStateForDoorChecks(roomId)
    const candidateDoorCandidates: Position[] = []

    sourceRoomState.forEach((row, y) => {
      row.forEach((tile, x) => {
        if (tile === 'D') {
          candidateDoorCandidates.push({ x, y })
        }
      })
    })

    return (
      candidateDoorCandidates.find((doorPosition) => {
        const tile = getTileAt(sourceRoomState, doorPosition.x, doorPosition.y)
        return tile === 'D' && isAdjacent(player, doorPosition) && isDoorLocked(roomId, doorPosition)
      }) ?? null
    )
  }

  function isInMapBounds(mapState: ReturnType<typeof getInitialRoomMap>, position: Position) {
    return Boolean(mapState[position.y]?.[position.x] !== undefined)
  }

  function isValidRoomId(roomId: unknown): roomId is RoomId {
    return typeof roomId === 'number' && Number.isFinite(roomId) && Number.isInteger(roomId)
  }

  function isValidPosition(position: unknown): position is Position {
    if (!position || typeof position !== 'object') return false
    const candidate = position as { x?: unknown; y?: unknown }

    return (
      typeof candidate.x === 'number' &&
      typeof candidate.y === 'number' &&
      Number.isFinite(candidate.x) &&
      Number.isFinite(candidate.y) &&
      Number.isInteger(candidate.x) &&
      Number.isInteger(candidate.y)
    )
  }

  function isTeleporterDirection(value: unknown): value is TeleporterDirection {
    return value === 'left' || value === 'right' || value === 'up' || value === 'down'
  }

  function isTeleporterDestination(value: unknown): value is TeleporterDestinationTransition {
    if (!value || typeof value !== 'object') return false
    const candidate = value as { targetRoom?: unknown; targetEntrance?: unknown; direction?: unknown }
    if (!isValidRoomId(candidate.targetRoom) || !isValidPosition(candidate.targetEntrance)) {
      return false
    }

    return candidate.direction === undefined || isTeleporterDirection(candidate.direction)
  }

  function sanitizePosition(position: unknown, fallback: Position): Position {
    if (!isValidPosition(position)) {
      return { ...fallback }
    }

    return {
      x: (position as Position).x,
      y: (position as Position).y,
    }
  }

  function sanitizeRoomStateForWrite(roomStateToUpdate: ReturnType<typeof getInitialRoomMap> | undefined) {
    if (!roomStateToUpdate || roomStateToUpdate.length === 0 || !Array.isArray(roomStateToUpdate)) {
      return null
    }

    return roomStateToUpdate.map((row) => (Array.isArray(row) ? [...row] : []))
  }

  function logS1Operation(step: string, details: Record<string, unknown>) {
    if (DEBUG_DISABLE_SECRET_TELEPORTERS) {
      return
    }

    console.log(`[S1 debug] ${step}`, {
      currentRoomId,
      ...details,
    })
  }

  function isT1TeleporterAt(roomId: RoomId = currentRoomId, position: Position) {
    if (!isValidRoomId(roomId) || !isValidPosition(position)) {
      return false
    }

    const roomTemplate = getRoomTemplate(roomId)
    const t1Position = roomTemplate.teleporterPositions.T1

    return Boolean(t1Position && isSamePosition(position, t1Position))
  }

  function isRoom6LevelSelectTeleporter(roomId: RoomId = currentRoomId, position: Position) {
    if (!isValidRoomId(roomId) || !isValidPosition(position)) {
      return false
    }
    return (
      (roomId === ROOM6_ID && isSamePosition(position, ROOM6_T5_TELEPORTER)) ||
      (roomId === ROOM6_LEVEL3_ID && isSamePosition(position, ROOM6_LEVEL3_LEVEL_SELECT_TELEPORTER))
    )
  }

  function isRoom4Level4LevelSelectTeleporter(roomId: RoomId = currentRoomId, position: Position) {
    if (!isValidRoomId(roomId) || !isValidPosition(position)) {
      return false
    }

    return roomId === ROOM4_LEVEL4_ID && isSamePosition(position, ROOM4_LEVEL4_LEVEL_SELECT_TELEPORTER)
  }

  function isRoom1TopRightTeleporter(roomId: RoomId = currentRoomId, position: Position) {
    if (!isValidRoomId(roomId) || !isValidPosition(position)) {
      return false
    }

    return roomId === 0 && isSamePosition(position, ROOM1_TOP_RIGHT_TELEPORTER)
  }

  function isRoom1Room6Teleporter(roomId: RoomId = currentRoomId, position: Position) {
    return roomId === ROOM1_ID && isValidPosition(position) && isSamePosition(position, ROOM1_ROOM6_TELEPORTER)
  }

  function isRoom1Level2InactiveTeleporter(roomId: RoomId = currentRoomId, position: Position) {
    return (
      roomId === ROOM1_LEVEL2_ID &&
      isValidPosition(position) &&
      isSamePosition(position, ROOM1_LEVEL2_INACTIVE_TELEPORTER)
    )
  }

  function isRoom1FirstTeleporter(roomId: RoomId = currentRoomId, position: Position) {
    if (roomId !== ROOM1_ID || !isValidRoomId(roomId) || !isValidPosition(position)) {
      return false
    }

    const firstTeleporter = getRoomTemplate(ROOM1_ID).teleporterPositions.T5
    return Boolean(firstTeleporter && isSamePosition(position, firstTeleporter))
  }

  function isRoom1FirstTeleporterReady() {
    const room1GuardianCat = getGuardianCatPosition(ROOM1_ID)
    return Boolean(
      unlockedRoomTransitionTeleporters[ROOM1_ID] ||
      (room1GuardianCat && isCatDefeated(room1GuardianCat, ROOM1_ID)),
    )
  }

  function isRoom1SecondTeleporter(roomId: RoomId = currentRoomId, position: Position) {
    if (!isValidRoomId(roomId) || !isValidPosition(position)) {
      return false
    }

    if (roomId !== 0 || !hasReplacedRoom1SecondTeleporter) {
      return false
    }

    return isSamePosition(position, ROOM1_SECOND_TELEPORTER)
  }

  function isRoom1SecondTeleporterReady(roomId: RoomId = currentRoomId) {
    if (!isValidRoomId(roomId)) {
      return false
    }

    if (roomId !== 0) {
      return false
    }

    return Boolean(unlockedRoomTransitionTeleporters[ROOM2_ID])
  }

  function getGuardianCatPosition(roomId: RoomId = currentRoomId) {
    const roomTemplate = getRoomTemplate(roomId)
    const rowIndex = roomTemplate.source.findIndex((row) => row.includes('C'))
    if (rowIndex === -1) return null

    const catColumn = roomTemplate.source[rowIndex].indexOf('C')
    return {
      x: catColumn,
      y: rowIndex,
    }
  }

  function isT1TeleporterReady(roomId: RoomId = currentRoomId, position: Position) {
    if (!isValidRoomId(roomId) || !isValidPosition(position)) {
      return false
    }

    const roomTemplate = getRoomTemplate(roomId)
    const t1Position = roomTemplate.teleporterPositions.T1
    if (!t1Position || !isSamePosition(position, t1Position)) {
      return false
    }

    const guardianCatPosition = getGuardianCatPosition(roomId)
    if (!guardianCatPosition) {
      return true
    }

    const room1GuardianCat = getGuardianCatPosition(ROOM1_ID)
    const isRoom1GuardianDefeated = room1GuardianCat ? isCatDefeated(room1GuardianCat, ROOM1_ID) : false
    const hasDefeatedAnyCatInRoom = Boolean(defeatedCatsByRoom[roomId] && Object.keys(defeatedCatsByRoom[roomId] ?? {}).length > 0)

    return (
      Boolean(unlockedRoomTransitionTeleporters[ROOM1_ID]) ||
      isCatDefeated(guardianCatPosition, roomId) ||
      isRoom1GuardianDefeated ||
      hasDefeatedAnyCatInRoom
    )
  }

  function isRoomTransitionReturnTeleporterAt(roomId: RoomId = currentRoomId, position: Position) {
    if (!isValidRoomId(roomId) || !isValidPosition(position)) {
      return false
    }

    const roomTemplate = getRoomTemplate(roomId)
    const t2Position = roomTemplate.teleporterPositions.T2
    if (!t2Position) {
      return false
    }

    return isSamePosition(position, t2Position) && !roomTemplate.teleporterPositions.T1
  }

  function isRoomTransitionReturnTeleporterReady(roomId: RoomId = currentRoomId, position: Position) {
    if (!isValidRoomId(roomId) || !isValidPosition(position)) {
      return false
    }

    if (roomId === ROOM2_ID) {
      return true
    }

    if (!isRoomTransitionReturnTeleporterAt(roomId, position)) {
      return false
    }

    if (roomId === TRAINING_DOJO_ID) {
      return true
    }

    if (roomId === ROOM3_ID) {
      return Boolean(unlockedRoomTransitionTeleporters[ROOM3_ID])
    }

    if (unlockedRoomTransitionTeleporters[roomId]) {
      return true
    }

    const guardianCatPosition = getGuardianCatPosition(roomId)
    if (!guardianCatPosition) {
      return true
    }

    return isCatDefeated(guardianCatPosition, roomId)
  }

  function isRoom3TransitionTeleporterAt(roomId: RoomId = currentRoomId, position: Position) {
    if (!isValidRoomId(roomId) || !isValidPosition(position)) {
      return false
    }

    const roomTemplate = getRoomTemplate(roomId)
    if (!roomTemplate.teleporterPositions.T1) {
      return false
    }

    const t2Position = roomTemplate.teleporterPositions.T2
    if (!t2Position) {
      return false
    }

    return isSamePosition(position, t2Position) && isSamePosition(position, ROOM2_ABOVE_SECOND_TELEPORTER)
  }

  function isRoom3T3TeleporterAt(roomId: RoomId = currentRoomId, position: Position) {
    if (!isValidRoomId(roomId) || !isValidPosition(position)) {
      return false
    }

    if (roomId !== ROOM3_ID) {
      return false
    }

    const roomTemplate = getRoomTemplate(roomId)
    const t3Position = roomTemplate.teleporterPositions.T3
    if (!t3Position) {
      return false
    }

    return isSamePosition(position, t3Position)
  }

  function isRoom4Or5T4TeleporterAt(roomId: RoomId = currentRoomId, position: Position) {
    if (!isValidRoomId(roomId) || !isValidPosition(position)) {
      return false
    }

    const roomTemplate = getRoomTemplate(roomId)
    const t4Position = roomTemplate.teleporterPositions.T4
    if (!t4Position) {
      return false
    }

    return isSamePosition(position, t4Position)
  }

  function isRoom3T3TeleporterReady(roomId: RoomId = currentRoomId, position: Position) {
    if (!isValidRoomId(roomId) || !isValidPosition(position)) {
      return false
    }

    if (!isRoom3T3TeleporterAt(roomId, position)) {
      return false
    }

    return doorUnlocked
  }

  function isRoom4T3TeleporterAt(roomId: RoomId = currentRoomId, position: Position) {
    if (!isValidRoomId(roomId) || !isValidPosition(position)) {
      return false
    }

    if (roomId !== ROOM4_ID) {
      return false
    }

    const roomTemplate = getRoomTemplate(roomId)
    const t3Position = roomTemplate.teleporterPositions.T3
    if (!t3Position) {
      return false
    }

    return isSamePosition(position, t3Position)
  }

  function isRoom7T6TeleporterAt(roomId: RoomId = currentRoomId, position: Position) {
    if (!isValidRoomId(roomId) || !isValidPosition(position)) {
      return false
    }

    if (roomId !== ROOM7_ID) {
      return false
    }

    const roomTemplate = getRoomTemplate(roomId)
    const t6Position = roomTemplate.teleporterPositions.T6
    if (!t6Position) {
      return false
    }

    return isSamePosition(position, t6Position)
  }

  function isRoom3TransitionTeleporterReady(roomId: RoomId = currentRoomId, position: Position) {
    if (!isValidRoomId(roomId) || !isValidPosition(position)) {
      return false
    }

    if (!isRoom3TransitionTeleporterAt(roomId, position)) {
      return false
    }

    return Boolean(unlockedRoomTransitionTeleporters[ROOM2_ID])
  }

  function isSecretLeftMovingSpecialBlock(blockPosition: Position, roomId: RoomId = currentRoomId) {
    if (!isValidRoomId(roomId) || !isValidPosition(blockPosition)) {
      return false
    }

    const roomTemplate = getRoomTemplate(roomId)
    const hasT1 = Boolean(roomTemplate.teleporterPositions.T1)
    return !hasT1 && isSamePosition(blockPosition, SECRET_LEFT_BLOCK_TARGET)
  }

  function isSlidingLeftMovingSpecialBlock(blockPosition: Position, roomId: RoomId = currentRoomId) {
    if (!isValidRoomId(roomId) || !isValidPosition(blockPosition)) {
      return false
    }

    return roomId === 0 && isSamePosition(blockPosition, ROOM1_SLIDING_LEFT_BLOCK_TARGET)
  }

  function isSecretVerticalMovingSpecialBlock(blockPosition: Position, roomId: RoomId = currentRoomId) {
    if (!isValidRoomId(roomId) || !isValidPosition(blockPosition)) {
      return false
    }

    const roomTemplate = getRoomTemplate(roomId)
    if (roomTemplate.teleporterPositions.T1) {
      return false
    }

    const movedTo = secretVerticalSpecialBlockByRoom[roomId]
    if (movedTo) {
      return isSamePosition(blockPosition, movedTo)
    }

    if (isRoom6DownOnlySecretSpecialBlock(blockPosition, roomId)) {
      return true
    }

    return isSamePosition(blockPosition, SECRET_VERTICAL_BLOCK_TARGET)
  }

  function isRoom6DownOnlySecretSpecialBlock(blockPosition: Position, roomId: RoomId = currentRoomId) {
    if (!isValidRoomId(roomId) || !isValidPosition(blockPosition)) {
      return false
    }

    if (roomId !== ROOM6_ID) {
      return false
    }

    const roomTemplate = getRoomTemplate(roomId)
    for (let y = 0; y < roomTemplate.source.length; y += 1) {
      const x = roomTemplate.source[y].indexOf('S')
      if (x >= 0) {
        return isSamePosition(blockPosition, { x, y })
      }
    }

    return false
  }

  function hasSecretVerticalSpecialMoved(roomId: RoomId = currentRoomId) {
    return Boolean(secretVerticalSpecialBlockByRoom[roomId])
  }

  function markSecretVerticalSpecialMoved(roomId: RoomId, target: Position) {
    setSecretVerticalSpecialBlockByRoom((previous) => ({
      ...previous,
      [roomId]: { ...target },
    }))
  }

  function getSecretRoom1TeleporterDestination(roomId: RoomId, tilePosition: Position) {
    logS1Operation('secret-teleporter-destination-enter', {
      roomId,
      tilePosition,
      hasSecretTeleporterState: Boolean(secretTeleporterInRoom1),
    })

    if (!isValidRoomId(roomId)) {
      console.warn('[S1 debug] secret teleporter destination blocked: invalid room id', {
        roomId,
        tilePosition,
      })
      return null
    }

    if (!isValidPosition(tilePosition)) {
      console.warn('[S1 debug] secret teleporter destination blocked: invalid tile position', {
        roomId,
        tilePosition,
      })
      return null
    }

    if (!secretTeleporterInRoom1) {
      logS1Operation('secret-teleporter-destination-miss', {
        reason: 'not-unlocked',
        roomId,
      })
      return null
    }

    if (!isValidPosition(secretTeleporterInRoom1.targetEntrance) || !isValidRoomId(secretTeleporterInRoom1.targetRoom)) {
      console.error('[S1 debug] secret teleporter state invalid while checking destination', {
        secretTeleporterInRoom1,
      })
      return null
    }

    if (roomId !== 0) {
      logS1Operation('secret-teleporter-destination-miss', {
        reason: 'wrong-room',
        roomId,
      })
      return null
    }

    if (!isSamePosition(tilePosition, ROOM1_SECRET_TELEPORTER)) {
      logS1Operation('secret-teleporter-destination-miss', {
        reason: 'wrong-tile',
        roomId,
        tilePosition,
      })
      return null
    }

    const nextDestination = { ...secretTeleporterInRoom1 }
    logS1Operation('secret-teleporter-destination-hit', {
      roomId,
      nextDestination,
    })
    return nextDestination
  }

  function ensureRoom1SecretTeleporterPresent() {
    try {
      logS1Operation('secret-teleporter-ensure-enter', { roomId: 0 })
      let didMutate = false
      const baseRoom = roomStates[0] ?? getInitialRoomMap(0)
      const safeBaseRoom = sanitizeRoomStateForWrite(baseRoom)

      if (!safeBaseRoom) {
        console.error('[S1 debug] secret teleporter ensure failed: invalid base room state', {
          previousRoomKeys: Object.keys(roomStates).map((key) => Number(key)),
        })
        return
      }

      if (
        safeBaseRoom[ROOM1_SECRET_TELEPORTER.y]?.[ROOM1_SECRET_TELEPORTER.x] === undefined
      ) {
        console.error('[S1 debug] secret teleporter ensure failed: out-of-bounds', {
          roomId: 0,
          rowCount: safeBaseRoom.length,
          colCount: safeBaseRoom[0]?.length ?? 0,
          roomTarget: ROOM1_SECRET_TELEPORTER,
        })
        return
      }

      if (safeBaseRoom[ROOM1_SECRET_TELEPORTER.y]?.[ROOM1_SECRET_TELEPORTER.x] === ROOM1_SECRET_TELEPORTER_CHAR) {
        return
      }

      safeBaseRoom[ROOM1_SECRET_TELEPORTER.y][ROOM1_SECRET_TELEPORTER.x] = ROOM1_SECRET_TELEPORTER_CHAR
      didMutate = true
      setRoomState(safeBaseRoom, 0)
      logS1Operation('secret-teleporter-ensure-exit', { roomId: 0, didMutate })
    } catch (error) {
      console.error('[S1 debug] secret teleporter ensure failed', {
        error: error instanceof Error ? error.message : String(error),
      })
      return
    }
  }

  function activateRoom1SecretTeleporter(destinationRoomId: RoomId): boolean {
    if (!isValidRoomId(destinationRoomId)) {
      console.error('[S1 debug] cannot activate secret teleporter: invalid destination room', {
        destinationRoomId,
      })
      return false
    }

    logS1Operation('secret-teleporter-activate-enter', { destinationRoomId })
    try {
      const targetEntrance = getRoomStartPosition(destinationRoomId)
      if (!isValidPosition(targetEntrance)) {
        console.error('[S1 debug] cannot activate secret teleporter: invalid target entrance', {
          destinationRoomId,
          targetEntrance,
        })
        return false
      }

      setSecretTeleporterInRoom1({
        targetRoom: destinationRoomId,
        targetEntrance,
      })
      ensureRoom1SecretTeleporterPresent()
      logS1Operation('secret-teleporter-activated', { destinationRoomId, targetEntrance })
      return true
    } catch (error) {
      console.error('[S1 debug] failed to activate secret teleporter', {
        destinationRoomId,
        error: error instanceof Error ? error.message : String(error),
      })
      return false
    }
  }

  useEffect(() => {
    const animationClock = setInterval(() => {
      setPlayerAnimation((current) => {
        const now = Date.now()
        const frameCount = PLAYER_FRAMES[current.mode]
        const frame = (current.frame + 1) % frameCount
        if (current.mode !== 'idle' && current.expiresAt > 0 && now >= current.expiresAt) {
          return { mode: 'idle', frame, expiresAt: 0 }
        }

        return { ...current, frame }
      })

      setDoorAnimation((current) => {
        if (current.state !== 'opening') return current

        const frame = current.frame + 1
        if (frame >= DOOR_OPENING_FRAMES) {
          return { state: 'open', frame: 0 }
        }

        return { ...current, frame }
      })

      setParticles((current) =>
        current
          .map((particle) => ({
            ...particle,
            x: particle.x + particle.vx,
            y: particle.y + particle.vy,
            life: particle.life - 1,
          }))
          .filter((particle) => particle.life > 0),
      )
    }, FRAME_MS)

    return () => clearInterval(animationClock)
  }, [])

  useEffect(() => {
    return () => {
      if (movingSpecialBlockTimer.current) {
        window.clearTimeout(movingSpecialBlockTimer.current)
      }
      if (roomTransitionTimer.current) {
        window.clearTimeout(roomTransitionTimer.current)
      }
      if (dojoAutoWalkTimer.current) {
        window.clearTimeout(dojoAutoWalkTimer.current)
      }
      if (catAttackTimer.current) {
        window.clearTimeout(catAttackTimer.current)
      }
      if (damageFlashTimer.current) {
        window.clearTimeout(damageFlashTimer.current)
      }
    }
  }, [])

  useEffect(() => {
    if (doorUnlocked && doorAnimation.state === 'closed') {
      setDoorAnimation({ state: 'opening', frame: 0 })
    }
  }, [doorAnimation.state, doorUnlocked])

  useEffect(() => {
    if (!secretTeleporterInRoom1) return
    if (currentRoomId !== 0) return
    ensureRoom1SecretTeleporterPresent()
  }, [currentRoomId, secretTeleporterInRoom1])

  useEffect(() => {
    if (!isFinalRoom || hasSeenFinalRoom || isTransitioning) return

    setHasSeenFinalRoom(true)
    spawnParticles('glow', player.x, player.y, 24)
    addMessage('You reached the final room. Find the open gate, stand next to it, and use :q.')
  }, [hasSeenFinalRoom, isFinalRoom, isTransitioning, player.x, player.y])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (isDead) {
        if (event.key.toLowerCase() === 'r') {
          event.preventDefault()
          restartGame()
        }
        return
      }
      if (hasEscaped) return
      if (isTransitioning) return

      if (isDojoCutsceneActive) {
        event.preventDefault()
        if (event.key === 'Enter' && dojoCutsceneStep !== null) {
          advanceDojoCutscene()
        }
        return
      }

      if (isRewardDialogueActive) {
        event.preventDefault()
        if (event.key === 'Enter') {
          advanceRewardDialogue()
        }
        return
      }

      if (showShop) {
        event.preventDefault()
        if (event.key === 'Escape' || event.key.toLowerCase() === 'x') {
          setShowShop(false)
          if (hasBow) {
            addMessage('Press B to use the bow.')
          }
        }
        if (event.key.toLowerCase() === 'j' || event.key.toLowerCase() === 'l') {
          moveShopSelection(1)
        }
        if (event.key.toLowerCase() === 'k' || event.key.toLowerCase() === 'h') {
          moveShopSelection(-1)
        }
        if (event.key === 'Enter') {
          buySelectedShopItem()
        }
        return
      }

      if (showInventory) {
        event.preventDefault()
        if (event.key === 'Escape' || event.key.toLowerCase() === 'x') {
          setShowInventory(false)
          setGearInfoMessage(null)
        }
        if (event.key.toLowerCase() === 'j' || event.key.toLowerCase() === 'l') {
          moveInventorySelection(1)
        }
        if (event.key.toLowerCase() === 'k' || event.key.toLowerCase() === 'h') {
          moveInventorySelection(-1)
        }
        if (event.key.toLowerCase() === 'u') {
          useSelectedInventoryItem()
        }
        if (event.key.toLowerCase() === 'm') {
          showSelectedGearInfo()
        }
        if (event.key === 'Enter') {
          useSelectedInventoryItem()
        }
        return
      }

      if (mode === 'levelSelect') {
        handleLevelSelectKeyDown(event)
        return
      }

      if (mode === 'roomSelect') {
        handleRoomSelectKeyDown(event)
        return
      }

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

      if (event.key.toLowerCase() === 'i') {
        event.preventDefault()
        setShowInventory(true)
        setShowGearDetails(false)
        setGearInfoMessage(null)
        setSelectedInventoryItem(0)
        setSelectedGearItem(0)
        addMessage('Inventory opened.')
        return
      }

      if (event.key === 'u') {
        event.preventDefault()
        unlockDoor()
        return
      }

      if (event.key === 'x') {
        event.preventDefault()
        const adjacentCat = getAdjacentCatPosition()
        if (!adjacentCat) {
          const hasAdjacentWall = isAdjacentTile('#')
          addMessage(hasAdjacentWall ? 'You strike the wall.' : 'You swing at the air.')
          setPlayerAnimation({
            mode: hasAdjacentWall ? 'bump' : 'attack',
            frame: 0,
            expiresAt: Date.now() + PLAYER_DURATIONS[hasAdjacentWall ? 'bump' : 'attack'],
          })
          spawnParticles(hasAdjacentWall ? 'debris' : 'spark', player.x, player.y, hasAdjacentWall ? 4 : 3)
          return
        }
        setPlayerAnimation({ mode: 'attack', frame: 0, expiresAt: Date.now() + PLAYER_DURATIONS.attack })
        spawnParticles('spark', adjacentCat.x, adjacentCat.y, 6)
        attackTile(adjacentCat)
        return
      }

      if (event.key.toLowerCase() === 's') {
        event.preventDefault()
        useSideKick()
        return
      }

      if (event.key.toLowerCase() === 'b') {
        event.preventDefault()
        useBow()
        return
      }

      if (event.key === ' ') {
        event.preventDefault()
        useDash()
        return
      }

      const movement = getMovement(event.key)
      if (!movement) return

      event.preventDefault()
      movePlayer(movement)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    commandInput,
    currentRoomId,
    currentLevel,
    keyCount,
    hasEscaped,
    hasUsedSingleRightSpecial,
    room3Level3BlockMoves,
    isDead,
    doorUnlocked,
    isTransitioning,
    isDojoCutsceneActive,
    isRewardDialogueActive,
    showShop,
    showInventory,
    showGearDetails,
    dojoCutsceneStep,
    rewardDialogueStep,
    hasLearnedDojoMoves,
    hasCatArmor,
    hasQuickdrawArmor,
    equippedArmor,
    equippedWeapon,
    heartPotions,
    goldCoins,
    hasBow,
    playerHealth,
    selectedInventoryItem,
    selectedGearItem,
    selectedShopItem,
    sideKickReadyAt,
    bowReadyAt,
    lastMoveDirection,
    unlockedLevels,
    selectedLevel,
    shouldChooseRoomAfterLevelSelect,
    roomSelectLevel,
    selectedRoomOption,
    mode,
    player,
    roomState,
    catHitsByRoom,
    defeatedCatsByRoom,
  ])

  function setRoomState(nextRoomState: ReturnType<typeof getInitialRoomMap>, targetRoom: RoomId = currentRoomId) {
    if (!isValidRoomId(targetRoom)) {
      console.error('[S1 debug] cannot set room state: invalid room id', { targetRoom })
      return
    }

    const safeNextRoomState = sanitizeRoomStateForWrite(nextRoomState)
    if (!safeNextRoomState) {
      console.error('[S1 debug] cannot set room state: invalid room map', { targetRoom })
      return
    }

    setRoomStates((previous) => ({
      ...previous,
      [targetRoom]: safeNextRoomState,
    }))
  }

  function setRoomTransitionDefaults(toRoomId: RoomId, targetEntrance: Position) {
    if (!isValidRoomId(toRoomId)) {
      console.error('[S1 debug] invalid transition room id', { toRoomId })
      return
    }

    const safeTargetEntrance = sanitizePosition(targetEntrance, { x: 1, y: 1 })
    if (!isValidPosition(targetEntrance)) {
      console.warn('[S1 debug] invalid transition target entrance, using default spawn', {
        toRoomId,
        targetEntrance,
      })
    }

    setRoomCatDefaults(toRoomId)
    console.log('[S1 debug] room-transition-load', {
      fromRoom: currentRoomId,
      toRoom: toRoomId,
      entrance: safeTargetEntrance,
    })
    setCurrentRoomId(toRoomId)
    setPlayer(safeTargetEntrance)
    setTransitionEntrance(null)
    setIsTransitioning(false)
    setTransitionOffsetPx(0)
    if (roomTransitionTimer.current) {
      window.clearTimeout(roomTransitionTimer.current)
      roomTransitionTimer.current = null
    }
    spawnParticles('spark', safeTargetEntrance.x, safeTargetEntrance.y, 8)
  }

  function startRoomTransition(
    destination: TeleporterDestinationTransition,
  ) {
    if (!isTeleporterDestination(destination)) {
      console.error('[S1 debug] startRoomTransition received invalid destination', { destination })
      addMessage('That teleporter is not active yet.')
      return
    }

    const toRoomId = destination.targetRoom
    const safeTargetEntrance = destination.targetEntrance
    const isRoom1EntryFromRoom2 = isValidRoomId(currentRoomId) && toRoomId === ROOM1_ID && currentRoomId === ROOM2_ID
    console.log('[S1 debug] startRoomTransition', {
      currentRoom: currentRoomId,
      destinationRoom: toRoomId,
      destinationCoordinates: safeTargetEntrance,
    })
    const safeFromRoom = isValidRoomId(currentRoomId) ? currentRoomId : toRoomId
    const fallbackDirection = toRoomId < safeFromRoom ? 'left' : 'right'
    const direction = destination.direction || fallbackDirection
    let toRoomState: ReturnType<typeof getInitialRoomMap> | null = roomStates[toRoomId] ?? null
    if (!toRoomState) {
      try {
        toRoomState = getInitialRoomMap(toRoomId)
      } catch (error) {
        console.error('[S1 debug] failed loading transition room', {
          toRoomId,
          error: error instanceof Error ? error.message : String(error),
        })
        addMessage('This teleporter cannot complete the transition yet.')
        return
      }
    }

    if (!toRoomState) {
      console.error('[S1 debug] no transition room available', { toRoomId })
      addMessage('This teleporter cannot complete the transition yet.')
      return
    }

    if (isRoom1EntryFromRoom2 && isSamePosition(safeTargetEntrance, ROOM2_MIDDLE_TELEPORTER_TARGET)) {
      setUnlockedRoomTransitionTeleporters((previous) => ({
        ...previous,
        [ROOM2_ID]: true,
      }))
      setHasReplacedRoom1SecondTeleporter(true)
      setRoomStates((previous) => {
        const room1State = sanitizeRoomStateForWrite(previous[ROOM1_ID] ?? toRoomState ?? getInitialRoomMap(ROOM1_ID))
        if (!room1State) {
          return previous
        }

        if (room1State[ROOM1_SECOND_TELEPORTER.y]?.[ROOM1_SECOND_TELEPORTER.x] === undefined) {
          return previous
        }

        room1State[ROOM1_SECOND_TELEPORTER.y][ROOM1_SECOND_TELEPORTER.x] = 'T'
        return {
          ...previous,
          [ROOM1_ID]: room1State,
        }
      })
    }

    const isHorizontal = direction === 'left' || direction === 'right'
    const transitionStartOffsetPx = isHorizontal
      ? direction === 'left'
        ? transitionFromWidthPx
        : 0
      : direction === 'up'
        ? transitionFromHeightPx
        : 0
    const transitionEndOffsetPx = isHorizontal
      ? direction === 'right'
        ? -transitionFromWidthPx
        : 0
      : direction === 'down'
        ? -transitionFromHeightPx
        : 0

    if (!roomStates[toRoomId]) {
      setRoomStates((previous) => ({ ...previous, [toRoomId]: toRoomState }))
    }

    setTransitionFromRoom(safeFromRoom)
    setTransitionToRoom(toRoomId)
    setTransitionDirection(direction)
    setTransitionEntrance(safeTargetEntrance)
    setIsTransitioning(true)
    setTransitionOffsetPx(transitionStartOffsetPx)

    requestAnimationFrame(() => {
      setTransitionOffsetPx(transitionEndOffsetPx)
    })

    if (roomTransitionTimer.current) {
      window.clearTimeout(roomTransitionTimer.current)
    }
    roomTransitionTimer.current = window.setTimeout(() => {
      setRoomTransitionDefaults(toRoomId, safeTargetEntrance)
    }, ROOM_TRANSITION_DURATION)

    addMessage('You step through the teleporter.')
  }

  function addMessage(nextMessage: string) {
    setMessage(nextMessage)
    setMessages((current) => [nextMessage, ...current].slice(0, 6))
  }

  function movePlayer(movement: Movement) {
    const next = { x: player.x + movement.x, y: player.y + movement.y }
    const nextTile = getTileAt(roomState, next.x, next.y)

    const level3Destination = getLevel3TeleporterDestination(currentRoomId, next)
    if (isTeleporterDestination(level3Destination)) {
      startRoomTransition(level3Destination)
      return
    }

    if (nextTile === '#') {
      addMessage('That path is blocked. Try another motion.')
      setPlayerAnimation({ mode: 'bump', frame: 0, expiresAt: Date.now() + PLAYER_DURATIONS.bump })
      spawnParticles('debris', player.x, player.y, 4)
      return
    }

    if (nextTile === 'D' && isDoorLocked(currentRoomId, next)) {
      addMessage('The door is locked. Find the key.')
      setPlayerAnimation({ mode: 'bump', frame: 0, expiresAt: Date.now() + PLAYER_DURATIONS.bump })
      spawnParticles('debris', player.x, player.y, 4)
      return
    }

    if (nextTile === 'E') {
      addMessage('The final gate is open. Stand beside it and use :q.')
      setPlayerAnimation({ mode: 'victory', frame: 0, expiresAt: Date.now() + PLAYER_DURATIONS.victory })
      spawnParticles('glow', next.x, next.y, 8)
      return
    }

    if (nextTile === 'C' && !isCatDefeated(next)) {
      addMessage('the cat blocks you.')
      setPlayerAnimation({ mode: 'bump', frame: 0, expiresAt: Date.now() + PLAYER_DURATIONS.bump })
      spawnParticles('debris', player.x, player.y, 4)
      return
    }

    if (nextTile === 'A' || nextTile === 'W') {
      if (nextTile === 'W') {
        setShowShop(true)
        setSelectedShopItem(0)
        setShopMessage(null)
        addMessage('The shopkeeper asks what you want to buy.')
        setPlayerAnimation({ mode: 'bump', frame: 0, expiresAt: Date.now() + PLAYER_DURATIONS.bump })
        return
      }

      const npcMessage = currentRoomId === DOJO_REWARD_ID ? 'The armor master stands ready.' : 'The trainer stands ready.'
      addMessage(npcMessage)
      setPlayerAnimation({ mode: 'bump', frame: 0, expiresAt: Date.now() + PLAYER_DURATIONS.bump })
      return
    }

    if (nextTile === 'B') {
      addMessage('Press U to open the chest.')
      setPlayerAnimation({ mode: 'bump', frame: 0, expiresAt: Date.now() + PLAYER_DURATIONS.bump })
      return
    }

    if (nextTile === 'S') {
      const didPush = pushSpecialBlock(next, movement)
      if (!didPush) {
        setPlayerAnimation({ mode: 'block-fail', frame: 0, expiresAt: Date.now() + PLAYER_DURATIONS['block-fail'] })
        return
      }
      applyPlayerMove(next, movement)
      return
    }

    if (nextTile === 'T') {
      if (isChallengeTeleporterAt(currentRoomId, next) && !isChallengeTeleporterReady(currentRoomId)) {
        addMessage('Defeat all the cats to unlock this teleporter.')
        setPlayerAnimation({ mode: 'hurt', frame: 0, expiresAt: Date.now() + PLAYER_DURATIONS.hurt })
        return
      }

      if (isFinalRewardLevelTeleporter(currentRoomId, next)) {
        enterLevelSelect()
        return
      }

      if (isRoom6LevelSelectTeleporter(currentRoomId, next)) {
        enterLevelSelect()
        return
      }

      if (isRoom4Level4LevelSelectTeleporter(currentRoomId, next)) {
        enterLevelSelect()
        return
      }

      if (isRoom1Level2InactiveTeleporter(currentRoomId, next)) {
        const destination = getTeleporterDestination(currentRoomId, next)
        if (isTeleporterDestination(destination)) {
          startRoomTransition(destination)
        } else {
          addMessage('This teleporter is ready, but it is not connected yet.')
        }
        return
      }

      let secretDestination: ReturnType<typeof getSecretRoom1TeleporterDestination> = null
      try {
        secretDestination = getSecretRoom1TeleporterDestination(currentRoomId, next)
      } catch (error) {
        console.error('[S1 debug] failed resolving secret teleporter destination', {
          currentRoomId,
          next,
          error: error instanceof Error ? error.message : String(error),
        })
      }

      if (isTeleporterDestination(secretDestination)) {
        logS1Operation('secret-teleporter-hit', { currentRoomId, next, secretDestination })
        startRoomTransition(secretDestination)
        return
      }

      if (isRoom1TopRightTeleporter(currentRoomId, next)) {
        let destination: ReturnType<typeof getTeleporterDestination> = null
        try {
          destination = getTeleporterDestination(currentRoomId, next)
        } catch (error) {
          console.error('[S1 debug] failed resolving room 1 always-ready teleporter destination', {
            currentRoomId,
            next,
            error: error instanceof Error ? error.message : String(error),
          })
        }

        if (isTeleporterDestination(destination)) {
          console.log('[S1 debug] teleporter-step', {
            currentRoom: currentRoomId,
            teleporterName: 'T5',
            destinationRoom: destination.targetRoom,
            destinationCoordinates: destination.targetEntrance,
          })
          startRoomTransition(destination)
        } else {
          addMessage('This teleporter is not active yet.')
        }
        return
      }

      if (isRoom1SecondTeleporter(currentRoomId, next) && !isRoom1SecondTeleporterReady()) {
        addMessage('This teleporter is locked.')
        setPlayerAnimation({ mode: 'hurt', frame: 0, expiresAt: Date.now() + PLAYER_DURATIONS.hurt })
        return
      }

      if (isRoom1SecondTeleporter(currentRoomId, next)) {
        const destination: TeleporterDestinationTransition = {
          targetRoom: ROOM3_ID,
          targetEntrance: getRoomStartPosition(ROOM3_ID),
          direction: 'down',
        }
        console.log('[S1 debug] teleporter-step', {
          currentRoom: currentRoomId,
          teleporterName: 'T2',
          destinationRoom: destination.targetRoom,
          destinationCoordinates: destination.targetEntrance,
        })
        startRoomTransition(destination)
        return
      }

      if (isRoom1FirstTeleporter(currentRoomId, next) && !isRoom1FirstTeleporterReady()) {
        addMessage('This teleporter is locked until the cat is defeated.')
        setPlayerAnimation({ mode: 'hurt', frame: 0, expiresAt: Date.now() + PLAYER_DURATIONS.hurt })
        return
      }

      try {
        if (isT1TeleporterAt(currentRoomId, next) && !isT1TeleporterReady(currentRoomId, next)) {
          addMessage('This teleporter is locked until the cat is defeated.')
          setPlayerAnimation({ mode: 'hurt', frame: 0, expiresAt: Date.now() + PLAYER_DURATIONS.hurt })
          return
        }
      } catch (error) {
        console.error('[S1 debug] failed checking room T1 teleporter state', {
          currentRoomId,
          next,
          error: error instanceof Error ? error.message : String(error),
        })
      }

      try {
        if (isRoomTransitionReturnTeleporterAt(currentRoomId, next) && !isRoomTransitionReturnTeleporterReady(currentRoomId, next)) {
          addMessage('This teleporter is locked until the cat is defeated.')
          setPlayerAnimation({ mode: 'hurt', frame: 0, expiresAt: Date.now() + PLAYER_DURATIONS.hurt })
          return
        }
      } catch (error) {
        console.error('[S1 debug] failed checking room return teleporter state', {
          currentRoomId,
          next,
          error: error instanceof Error ? error.message : String(error),
        })
      }

      try {
        if (isRoom3TransitionTeleporterAt(currentRoomId, next) && !isRoom3TransitionTeleporterReady(currentRoomId, next)) {
          addMessage('This teleporter is locked. Defeat the room 2 cat and use room 2 T2 first.')
          setPlayerAnimation({ mode: 'hurt', frame: 0, expiresAt: Date.now() + PLAYER_DURATIONS.hurt })
          return
        }
      } catch (error) {
        console.error('[S1 debug] failed checking room 3 teleporter state', {
          currentRoomId,
          next,
          error: error instanceof Error ? error.message : String(error),
        })
      }

      try {
        if (isRoom3T3TeleporterAt(currentRoomId, next) && !isRoom3T3TeleporterReady(currentRoomId, next)) {
          addMessage('This teleporter is locked. Unlock the door first.')
          setPlayerAnimation({ mode: 'hurt', frame: 0, expiresAt: Date.now() + PLAYER_DURATIONS.hurt })
          return
        }
      } catch (error) {
        console.error('[S1 debug] failed checking room 3 T3 teleporter state', {
          currentRoomId,
          next,
          error: error instanceof Error ? error.message : String(error),
        })
      }

      let destination: ReturnType<typeof getTeleporterDestination> = null
      try {
        destination = getTeleporterDestination(currentRoomId, next)
      } catch (error) {
        console.error('[S1 debug] failed resolving teleporter destination', {
          currentRoomId,
          next,
          error: error instanceof Error ? error.message : String(error),
        })
      }

      if (!destination) {
        addMessage('This teleporter is not active yet.')
        return
      }

      if (isTeleporterDestination(destination)) {
        const fixedDestination = isSamePosition(next, ROOM1_SECOND_TELEPORTER) && destination.targetRoom === ROOM2_ID
          ? {
            ...destination,
            targetRoom: ROOM3_ID,
            targetEntrance: getRoomStartPosition(ROOM3_ID),
            direction: destination.direction ?? 'up',
          }
          : destination
        if (isSamePosition(next, ROOM1_SECOND_TELEPORTER)) {
          console.log('[S1 debug] teleporter-step', {
            currentRoom: currentRoomId,
            teleporterName: 'T2',
            destinationRoom: fixedDestination.targetRoom,
            destinationCoordinates: fixedDestination.targetEntrance,
          })
        }
        if (isT1TeleporterAt(currentRoomId, next) && (currentRoomId === ROOM2_ID || destination.targetRoom === ROOM2_ID)) {
          setUnlockedRoomTransitionTeleporters((previous) => ({
            ...previous,
            [ROOM2_ID]: true,
          }))
        }

        if (isRoomTransitionReturnTeleporterAt(currentRoomId, next)) {
          setUnlockedRoomTransitionTeleporters((previous) => ({
            ...previous,
            [currentRoomId]: true,
          }))
        }
        startRoomTransition(fixedDestination)
      } else {
        console.error('[S1 debug] invalid teleporter destination shape', { destination })
      }
      return
    }

    let nextRoomState = nextTile === 'K' ? cloneRoomMap(roomState) : null
    if (nextRoomState) {
      const didPickup = consumeKey(nextRoomState, next)
      if (didPickup) {
        placeWallAfterKey(nextRoomState)
        setRoomState(nextRoomState)
        setKeyCount((current) => current + 1)
        addMessage('You pick up the key.')
      }
    }

    applyPlayerMove(next, movement)
  }

  function applyPlayerMove(next: Position, movement: Movement) {
    if (movement.x !== 0 || movement.y !== 0) {
      setLastMoveDirection(movement)
    }
    setPlayer(next)
    const nextMode: PlayerAnimMode = movement.isRun ? 'run' : 'walk'
    setPlayerAnimation({ mode: nextMode, frame: 0, expiresAt: Date.now() + PLAYER_DURATIONS[nextMode] })

    if (movement.isRun) {
      spawnParticles('dust', next.x, next.y, 5)
    } else {
      spawnParticles('dust', next.x, next.y, 1)
      if (next.x % 3 === 0 && next.y % 2 === 0) {
        spawnParticles('glow', next.x, next.y, 1)
      }
    }

    addMessage('You move through the cell.')
  }

  function pushSpecialBlock(blockPosition: Position, movement: Movement) {
    const isSecretLeftMovingBlock = isSecretLeftMovingSpecialBlock(blockPosition)
    const isLeftMovingSpecialBlock =
      (blockPosition.x === SPECIAL_BLOCK_LEFT_TARGET.x && blockPosition.y === SPECIAL_BLOCK_LEFT_TARGET.y) ||
      isSamePosition(blockPosition, ROOM1_SLIDING_LEFT_BLOCK_TARGET)
    const isUpMovingSpecialBlock =
      blockPosition.x === SPECIAL_BLOCK_UP_TARGET.x && blockPosition.y === SPECIAL_BLOCK_UP_TARGET.y
    const isRoom1SpecialBlockS1 = currentRoomId === 0 && isSamePosition(blockPosition, SPECIAL_BLOCK_LEFT_TARGET)
    const isRoom1SpecialBlockS2 = currentRoomId === 0 && isSamePosition(blockPosition, SPECIAL_BLOCK_UP_TARGET)
    const isRoom1SlidingSpecialBlock = isSlidingLeftMovingSpecialBlock(blockPosition, currentRoomId)
    const isSecretVerticalMovingBlock = isSecretVerticalMovingSpecialBlock(blockPosition)
    const isRoom6DownOnlySpecialBlock = isRoom6DownOnlySecretSpecialBlock(blockPosition)
    const isSecretVerticalMovedBlock = hasSecretVerticalSpecialMoved()
    const isSingleUseRightSpecialStart =
      blockPosition.x === SINGLE_USE_RIGHT_SPECIAL_TARGET.x && blockPosition.y === SINGLE_USE_RIGHT_SPECIAL_TARGET.y
    const isSingleUseRightSpecialDone =
      hasUsedSingleRightSpecial &&
      blockPosition.x === SINGLE_USE_RIGHT_SPECIAL_END.x &&
      blockPosition.y === SINGLE_USE_RIGHT_SPECIAL_END.y
    const isRoom3Level3RightBlock = currentRoomId === ROOM3_LEVEL3_ID
    const isS1Move = isSecretLeftMovingBlock || isLeftMovingSpecialBlock
    const didUnlockSecretTeleporter = isSecretLeftMovingBlock && !secretTeleporterInRoom1
    let wasSecretTeleporterActivated = false

    if (isS1Move) {
      logS1Operation('s1-push-start', {
        blockPosition,
        movement,
        roomRows: roomState.length,
        roomCols: roomState[0]?.length ?? 0,
        tileAtBlock: roomState[blockPosition.y]?.[blockPosition.x],
      })
    }

    if (isSecretLeftMovingBlock || isLeftMovingSpecialBlock) {
      if (movement.x !== -1 || movement.y !== 0) {
        addMessage('That special block only moves left.')
        if (isS1Move) {
          logS1Operation('s1-push-blocked', {
            reason: 'invalid-direction',
            movement,
          })
        }
        return false
      }
    } else if (isSecretVerticalMovingBlock) {
      if (isSecretVerticalMovedBlock) {
        addMessage('That special block cannot move anymore.')
        if (isS1Move) {
          logS1Operation('s1-push-blocked', {
            reason: 'already-moved',
          })
        }
        return false
      }

      if (
        movement.x !== 0
        || (isRoom6DownOnlySpecialBlock
          ? movement.y !== 1
          : (movement.y !== -1 && movement.y !== 1))
      ) {
        addMessage(isRoom6DownOnlySpecialBlock ? 'That special block only moves down.' : 'That special block only moves up or down.')
        return false
      }
    } else if (isUpMovingSpecialBlock) {
      if (movement.x !== 0 || movement.y !== -1) {
        addMessage('That special block only moves up.')
        return false
      }
    } else if (isRoom3Level3RightBlock) {
      if (room3Level3BlockMoves >= 2) {
        addMessage('That special block cannot move anymore.')
        return false
      }
      if (movement.x !== 1 || movement.y !== 0) {
        addMessage('That special block only moves right.')
        return false
      }
    } else if (isSingleUseRightSpecialDone || isSingleUseRightSpecialStart) {
      if (isSingleUseRightSpecialDone) {
        addMessage('That special block cannot move anymore.')
        return false
      }
      if (hasUsedSingleRightSpecial) {
        addMessage('That special block cannot move anymore.')
        return false
      }
      if (movement.x !== 1 || movement.y !== 0) {
        addMessage('That special block only moves right, once.')
        return false
      }
    } else if (movement.x !== 0 || movement.y !== -1) {
      addMessage('The special block only moves upward.')
      return false
    }

    const getLeftSlidingTarget = () => {
      let candidate = { x: blockPosition.x - 1, y: blockPosition.y }

      while (true) {
        const nextCandidate = { x: candidate.x - 1, y: candidate.y }
        if (!isInMapBounds(roomState, nextCandidate)) {
          break
        }

        const nextTile = getTileAt(roomState, nextCandidate.x, nextCandidate.y)
        if (nextTile === '#' || nextTile === 'S' || nextTile === 'P') {
          break
        }

        if (nextTile === 'D' && isDoorLocked(currentRoomId, nextCandidate)) {
          break
        }

        candidate = nextCandidate
      }

      return candidate
    }

    const pushTarget = isSecretLeftMovingBlock || isLeftMovingSpecialBlock
      ? isRoom1SlidingSpecialBlock
        ? getLeftSlidingTarget()
        : { x: blockPosition.x - 1, y: blockPosition.y }
      : isRoom3Level3RightBlock
        ? { x: blockPosition.x + 1, y: blockPosition.y }
        : isSingleUseRightSpecialStart
        ? { x: blockPosition.x + 1, y: blockPosition.y }
        : isSecretVerticalMovingBlock
          ? { x: blockPosition.x, y: blockPosition.y + movement.y }
          : { x: blockPosition.x, y: blockPosition.y - 1 }

    if (isS1Move) {
      logS1Operation('s1-push-target', {
        pushTarget,
        roomRows: roomState.length,
        roomCols: roomState[0]?.length ?? 0,
      })
    }

    if (!isInMapBounds(roomState, blockPosition) || !isInMapBounds(roomState, pushTarget)) {
      addMessage('The block is blocked.')
      if (isS1Move) {
        logS1Operation('s1-push-blocked', {
          reason: 'out-of-bounds',
          pushTarget,
        })
      }
      return false
    }

    const pushTile = getTileAt(roomState, pushTarget.x, pushTarget.y)

    if (pushTile === '#') {
      addMessage('The block is jammed against stone.')
      if (isS1Move) {
        logS1Operation('s1-push-blocked', {
          reason: 'blocked-by-wall',
          pushTarget,
          pushTile,
        })
      }
      return false
    }

    if (pushTile === 'D' && isDoorLocked(currentRoomId, pushTarget)) {
      addMessage('The special block cannot push through the locked door.')
      if (isS1Move) {
        logS1Operation('s1-push-blocked', {
          reason: 'blocked-by-door',
          pushTarget,
          pushTile,
        })
      }
      return false
    }

    if (pushTile === 'S') {
      addMessage('The block is blocked.')
      if (isS1Move) {
        logS1Operation('s1-push-blocked', {
          reason: 'blocked-by-special-block',
          pushTarget,
          pushTile,
        })
      }
      return false
    }

    if (pushTile === 'P') {
      addMessage('The block is blocked.')
      if (isS1Move) {
        logS1Operation('s1-push-blocked', {
          reason: 'blocked-by-obstacle',
          pushTarget,
          pushTile,
        })
      }
      return false
    }

    const nextRoomState = cloneRoomMap(roomState)
    nextRoomState[blockPosition.y][blockPosition.x] = '.'
    nextRoomState[pushTarget.y][pushTarget.x] = 'S'

    if (isS1Move) {
      logS1Operation('s1-room-update-before', {
        beforeFrom: roomState[blockPosition.y][blockPosition.x],
        beforeTo: roomState[pushTarget.y][pushTarget.x],
        nextFrom: nextRoomState[blockPosition.y][blockPosition.x],
        nextTo: nextRoomState[pushTarget.y][pushTarget.x],
      })
    }

    try {
      setRoomState(nextRoomState)
    } catch (error) {
      console.error('[S1 debug] failed applying room state update for S1', {
        error: error instanceof Error ? error.message : String(error),
        blockPosition,
        pushTarget,
        currentRoomId,
      })
      return false
    }
    if (isS1Move) {
      logS1Operation('s1-room-updated', {
        toRoomId: currentRoomId,
        roomRows: nextRoomState.length,
        roomCols: nextRoomState[0]?.length ?? 0,
      })
    }

    if (isSingleUseRightSpecialStart) {
      setHasUsedSingleRightSpecial(true)
    }
    if (isRoom3Level3RightBlock) {
      setRoom3Level3BlockMoves((current) => Math.min(2, current + 1))
    }
    if (isSecretLeftMovingBlock) {
      if (isS1Move) {
        logS1Operation('s1-secret-teleporter-activation-attempt', {
          blockPosition,
          disabled: DEBUG_DISABLE_SECRET_TELEPORTERS,
          currentRoomId,
        })
      }
      if (!isValidRoomId(currentRoomId) || !isValidPosition(blockPosition) || !isInMapBounds(roomState, blockPosition)) {
        console.error('[S1 debug] invalid room or block position while activating secret teleporter', {
          currentRoomId,
          blockPosition,
          roomStateRows: roomState.length,
          roomStateCols: roomState[0]?.length ?? 0,
        })
      } else {
        try {
          wasSecretTeleporterActivated = activateRoom1SecretTeleporter(currentRoomId)
        } catch (error) {
          console.error('[S1 debug] secret teleporter activation threw', {
            error: error instanceof Error ? error.message : String(error),
          })
        }
      }
    }
    if (isSecretVerticalMovingBlock) {
      try {
        markSecretVerticalSpecialMoved(currentRoomId, pushTarget)
      } catch (error) {
        console.error('[S1 debug] failed marking vertical special block move', {
          currentRoomId,
          pushTarget,
          error: error instanceof Error ? error.message : String(error),
        })
      }
    }

    if (movingSpecialBlockTimer.current) {
      window.clearTimeout(movingSpecialBlockTimer.current)
    }
    setMovingSpecialBlock(pushTarget)
    movingSpecialBlockTimer.current = window.setTimeout(() => setMovingSpecialBlock(null), 280)
    spawnParticles('spark', pushTarget.x, pushTarget.y, 8)
    addMessage(
      isRoom1SpecialBlockS1
        ? `You push S1 ${isLeftMovingSpecialBlock ? 'to the left.' : 'forward.'}`
        : isRoom1SpecialBlockS2
          ? `You push S2 ${isUpMovingSpecialBlock ? 'up.' : isSecretVerticalMovingBlock ? (movement.y === -1 ? 'up.' : 'down.') :
          'forward.'}`
          : isLeftMovingSpecialBlock
            ? 'You push the special block to the left.'
            : isUpMovingSpecialBlock
              ? 'You push the special block up.'
              : isSecretVerticalMovingBlock
                ? `You push the special block ${movement.y === -1 ? 'up' : 'down'}.`
                : isSingleUseRightSpecialStart
                  ? 'You push the special block to the right.'
                  : 'You push the special block upward.',
    )
    if (didUnlockSecretTeleporter && wasSecretTeleporterActivated) {
      addMessage('you unlocked a secret teleporter. find it and use it.')
    }
    return true
  }

  function attackTile(target: Position) {
    const tileAtTarget = getTileAt(roomState, target.x, target.y)
    if (tileAtTarget !== 'C') {
      addMessage('You swing at the air.')
      return
    }

    if (currentRoomId === TRAINING_DOJO_ID) {
      addMessage('You strike the dummy.')
      return
    }

    if (isCatDefeated(target)) {
      addMessage('The cat is already defeated.')
      return
    }

    const updatedHits = getCatHits(target) + 1
    if (updatedHits >= CAT_HITS_TO_DISPEL) {
      const roomTemplate = getRoomTemplate(currentRoomId)
      const hasReturnTeleporter = Boolean(roomTemplate.teleporterPositions.T2) && !roomTemplate.teleporterPositions.T1
      const shouldUnlockReturnTeleporter = hasReturnTeleporter && currentRoomId === ROOM3_ID
      const shouldDropKey =
        currentRoomId !== ROOM1_ID && !isRoom2Level5BottomLeftCat(target) && !isDojoChallengeRewardlessRoom(currentRoomId)
      const shouldClearChallengeCat = isChallengeRoom(currentRoomId)
      const shouldClearDefeatedCat = shouldClearChallengeCat || isRoom2Level5BottomLeftCat(target)
      const nextRoomState = cloneRoomMap(roomState)

      if (shouldDropKey && isInMapBounds(nextRoomState, target)) {
        nextRoomState[target.y][target.x] = 'K'
        addMessage('The cat drops a key.')
      }

      if (shouldClearDefeatedCat && !shouldDropKey && isInMapBounds(nextRoomState, target)) {
        nextRoomState[target.y][target.x] = '.'
      }

      const hasClearedRoom2Level5BottomLeftCats =
        currentRoomId === ROOM2_LEVEL5_ID &&
        getCatPositions(nextRoomState).every((catPosition) => !isRoom2Level5BottomLeftCat(catPosition))

      if (hasClearedRoom2Level5BottomLeftCats) {
        nextRoomState[ROOM2_LEVEL5_CLEAR_KEY_POSITION.y][ROOM2_LEVEL5_CLEAR_KEY_POSITION.x] = 'K'
        addMessage('All cats defeated. A key appears.')
      }

      if ((shouldDropKey || shouldClearDefeatedCat) && isInMapBounds(nextRoomState, target)) {
        setRoomState(nextRoomState)
      }

      setDefeatedCatsByRoom((previous) => ({
        ...previous,
        [currentRoomId]: {
          ...(previous[currentRoomId] ?? {}),
          [getCatKey(target)]: true,
        },
      }))
      const room1GuardianCat = getGuardianCatPosition(ROOM1_ID)
      const isRoom1GuardianCat = Boolean(room1GuardianCat && isSamePosition(target, room1GuardianCat))

      if (currentRoomId === ROOM1_ID || isRoom1GuardianCat) {
        setUnlockedRoomTransitionTeleporters((previous) => ({
          ...previous,
          [ROOM1_ID]: true,
        }))
      }
      setCatHitsByRoom((previous) => ({
        ...previous,
        [currentRoomId]: {
          ...(previous[currentRoomId] ?? {}),
          [getCatKey(target)]: CAT_HITS_TO_DISPEL,
        },
      }))
      addMessage(shouldClearChallengeCat ? 'The challenge cat is defeated.' : 'The guardian cat is defeated.')
      if (hasReturnTeleporter) {
        addMessage('You unlocked the room teleporter.')
      }
      if (shouldClearChallengeCat && getCatPositions(nextRoomState).length === 0) {
        setUnlockedRoomTransitionTeleporters((previous) => ({
          ...previous,
          [currentRoomId]: true,
        }))
        addMessage('All cats defeated. The teleporter unlocks.')
      }
      if (shouldUnlockReturnTeleporter) {
        setUnlockedRoomTransitionTeleporters((previous) => ({
          ...previous,
          [ROOM3_ID]: true,
        }))

      }
      return
    }

    addMessage(`You strike the cat (${updatedHits}/${CAT_HITS_TO_DISPEL}).`)
    setCatHitsByRoom((previous) => ({
      ...previous,
      [currentRoomId]: {
        ...(previous[currentRoomId] ?? {}),
        [getCatKey(target)]: updatedHits,
      },
    }))
  }

  function consumeKey(mapState: string[][], keyPosition: Position) {
    if (mapState[keyPosition.y]?.[keyPosition.x] !== 'K') {
      return false
    }

    mapState[keyPosition.y][keyPosition.x] = '.'
    return true
  }

  function placeWallAfterKey(mapState: string[][]) {
    if (mapState[WALL_AFTER_KEY_TILE.y]?.[WALL_AFTER_KEY_TILE.x] !== undefined) {
      mapState[WALL_AFTER_KEY_TILE.y][WALL_AFTER_KEY_TILE.x] = '#'
    }
  }

  function unlockDoor() {
    const chestPosition = getAdjacentChestPosition()
    if (chestPosition) {
      openChest(chestPosition)
      return
    }

    const targetDoor = getLockedAdjacentDoorPosition()
    if (!targetDoor) {
      addMessage('Move next to the door to unlock it.')
      return
    }

    if (!canUnlockDoorFromCurrentSide(currentRoomId, targetDoor)) {
      addMessage('This door only unlocks from the left side.')
      return
    }

    if (keyCount <= 0) {
      addMessage('You do not have the key.')
      return
    }

    if (isMainDoorPosition(currentRoomId, targetDoor)) {
      if (isMainDoorUnlocked(currentRoomId)) {
        addMessage('The door is already unlocked.')
        return
      }
    }

    if (roomState[targetDoor.y]?.[targetDoor.x] !== 'D') {
      addMessage('Move next to the door to unlock it.')
      return
    }

    const nextRoomState = cloneRoomMap(roomState)
    nextRoomState[targetDoor.y][targetDoor.x] = 'O'
    setRoomState(nextRoomState)
    setKeyCount((current) => Math.max(0, current - 1))
    setDoorAnimation({ state: 'opening', frame: 0 })
    addMessage('The key turns in the lock. The door unlocks.')
  }

  function restartGame(messageText = gameIntroMessage) {
    setCurrentRoomId(ROOM1_ID)
    setCurrentLevel(1)
    setSelectedLevel(2)
    setLevelSelectMaxLevel(MAX_LEVELS)
    setUnlockedLevels({ 1: true })
    setMode('normal')
    setPlayer(ROOM1_START_SPAWN)
    setRoomStates({ [ROOM1_ID]: getInitialRoomMap(ROOM1_ID) })
    setKeyCount(0)
    setHasUsedSingleRightSpecial(false)
    setRoom3Level3BlockMoves(0)
    setSecretVerticalSpecialBlockByRoom({})
    setIsDead(false)
    setHasEscaped(false)
    setHasSeenFinalRoom(false)
    setShowHelp(true)
    setMessages([messageText])
    setMessage(messageText)
    setCatHitsByRoom({})
    setDefeatedCatsByRoom({})
    setSecretTeleporterInRoom1(null)
    setUnlockedRoomTransitionTeleporters({})
    setHasReplacedRoom1SecondTeleporter(false)
    setHasCompletedDojoTraining(false)
    setHasLearnedDojoMoves(false)
    setHasCatArmor(false)
    setHasQuickdrawArmor(false)
    setEquippedArmor(null)
    setHeartPotions(0)
    setGoldCoins(0)
    setHasBow(false)
    setEquippedWeapon(null)
    setShowShop(false)
    setSelectedShopItem(0)
    setShopMessage(null)
    setShowInventory(false)
    setShowGearDetails(false)
    setSelectedInventoryItem(0)
    setSelectedGearItem(0)
    setPotionNotice(null)
    setIsDamageFlashActive(false)
    setDojoCutsceneStep(null)
    setRewardDialogueStep(null)
    setIsDojoAutoWalking(false)
    setPlayerHealth(DOJO_MAX_HEALTH)
    setLastMoveDirection({ x: 1, y: 0, isRun: false })
    setSideKickReadyAt(0)
    setBowReadyAt(0)
    setArrowShots([])
    setNowMs(Date.now())
    setPlayerAnimation({ mode: 'idle', frame: 0, expiresAt: 0 })
    setDoorAnimation({ state: 'closed', frame: 0 })
    setMovingSpecialBlock(null)
    setTransitionFromRoom(0)
    setTransitionToRoom(0)
    setTransitionEntrance(null)
    setIsTransitioning(false)
    setTransitionOffsetPx(0)
    if (movingSpecialBlockTimer.current) {
      window.clearTimeout(movingSpecialBlockTimer.current)
      movingSpecialBlockTimer.current = null
    }
    if (roomTransitionTimer.current) {
      window.clearTimeout(roomTransitionTimer.current)
      roomTransitionTimer.current = null
    }
    if (dojoAutoWalkTimer.current) {
      window.clearTimeout(dojoAutoWalkTimer.current)
      dojoAutoWalkTimer.current = null
    }
    if (catAttackTimer.current) {
      window.clearTimeout(catAttackTimer.current)
      catAttackTimer.current = null
    }
    if (damageFlashTimer.current) {
      window.clearTimeout(damageFlashTimer.current)
      damageFlashTimer.current = null
    }
    setParticles([])
  }

  function getAdjacentCatPosition() {
    const adjacentTiles: Position[] = [
      { x: player.x - 1, y: player.y },
      { x: player.x + 1, y: player.y },
      { x: player.x, y: player.y - 1 },
      { x: player.x, y: player.y + 1 },
    ]

    return (
      adjacentTiles.find(
        (position) => getTileAt(roomState, position.x, position.y) === 'C' && !isCatDefeated(position),
      ) ?? null
    )
  }

  function getAdjacentChestPosition() {
    const adjacentTiles: Position[] = [
      { x: player.x - 1, y: player.y },
      { x: player.x + 1, y: player.y },
      { x: player.x, y: player.y - 1 },
      { x: player.x, y: player.y + 1 },
    ]

    return adjacentTiles.find((position) => getTileAt(roomState, position.x, position.y) === 'B') ?? null
  }

  function getAdjacentFinalGatePosition() {
    if (currentRoomId !== ROOM3_LEVEL5_ID) {
      return null
    }

    const adjacentTiles: Position[] = [
      { x: player.x - 1, y: player.y },
      { x: player.x + 1, y: player.y },
      { x: player.x, y: player.y - 1 },
      { x: player.x, y: player.y + 1 },
    ]

    return adjacentTiles.find((position) => getTileAt(roomState, position.x, position.y) === 'E') ?? null
  }

  function openChest(chestPosition: Position) {
    const nextRoomState = cloneRoomMap(roomState)
    if (nextRoomState[chestPosition.y]?.[chestPosition.x] !== 'B') {
      addMessage('The chest is already open.')
      return
    }

    nextRoomState[chestPosition.y][chestPosition.x] = '.'
    setRoomState(nextRoomState)
    const isRoom2Level4GoldChest = currentRoomId === ROOM2_LEVEL4_ID && chestPosition.x === 1 && chestPosition.y === 4
    const isRoom3Level4GoldChest = currentRoomId === ROOM3_LEVEL4_ID && chestPosition.x === 16 && chestPosition.y === 14
    const isRoom4Level4QuickdrawChest = currentRoomId === ROOM4_LEVEL4_ID && chestPosition.x === 5 && chestPosition.y === 3
    if (isRoom4Level4QuickdrawChest) {
      const rewardMessage = `You got 5 gold coins and ${QUICKDRAW_ARMOR_NAME}.`
      setGoldCoins((current) => current + 5)
      setHasQuickdrawArmor(true)
      setEquippedArmor('quickdraw')
      setPotionNotice(`+ 5 gold, ${QUICKDRAW_ARMOR_NAME}`)
      addMessage(`${rewardMessage} Your attacks recover faster.`)
      spawnParticles('spark', chestPosition.x, chestPosition.y, 14)
      return
    }

    if (isRoom3Level4GoldChest) {
      const coinMessage = 'You got 1 gold coin.'
      setGoldCoins((current) => current + 1)
      setPotionNotice(coinMessage)
      addMessage(coinMessage)
      spawnParticles('spark', chestPosition.x, chestPosition.y, 12)
      return
    }

    if (isRoom2Level4GoldChest) {
      const coinMessage = 'You got 15 gold coins.'
      setGoldCoins((current) => current + 15)
      setPotionNotice(coinMessage)
      addMessage(coinMessage)
      spawnParticles('spark', chestPosition.x, chestPosition.y, 12)
      return
    }

    const isRoom2Level5TopRightChest = currentRoomId === ROOM2_LEVEL5_ID && chestPosition.x === 19 && chestPosition.y >= 1 && chestPosition.y <= 3
    if (isRoom2Level5TopRightChest) {
      const rewardMessage = 'You got 2 gold coins and 1 heart potion.'
      setGoldCoins((current) => current + 2)
      setHeartPotions((current) => current + 1)
      setPotionNotice('+ 2 gold, + 1 heart potion')
      addMessage(rewardMessage)
      spawnParticles('spark', chestPosition.x, chestPosition.y, 12)
      return
    }

    const isRoom2Level5TopLeftChest = currentRoomId === ROOM2_LEVEL5_ID && chestPosition.y === 2 && chestPosition.x >= 7 && chestPosition.x <= 9
    if (isRoom2Level5TopLeftChest) {
      const rewardMessage = 'You got 3 heart potions.'
      setHeartPotions((current) => current + 3)
      setPotionNotice('+ 3 heart potions')
      addMessage(rewardMessage)
      spawnParticles('spark', chestPosition.x, chestPosition.y, 12)
      return
    }

    if (isLevel5Room(currentRoomId)) {
      const coinMessage = 'You got 1 gold coin.'
      setGoldCoins((current) => current + 1)
      setPotionNotice(coinMessage)
      addMessage(coinMessage)
      spawnParticles('spark', chestPosition.x, chestPosition.y, 12)
      return
    }

    const isRoom2Level3BottomLeftChest = currentRoomId === ROOM2_LEVEL3_ID && chestPosition.x === 1 && chestPosition.y === 15
    const isRoom5Level3TopChest = currentRoomId === ROOM5_LEVEL3_ID && chestPosition.x === 8 && chestPosition.y === 1
    const potionReward = isRoom2Level3BottomLeftChest || isRoom5Level3TopChest ? 2 : isLevel3Room(currentRoomId) ? 1 : currentRoomId === DOJO_FINAL_REWARD_ID ? 5 : 2
    const potionMessage = isRoom2Level3BottomLeftChest ? 'You got 2 heart potions and 1 key.' : `You got ${potionReward} heart potions.`
    setHeartPotions((current) => current + potionReward)
    if (isRoom2Level3BottomLeftChest) {
      setKeyCount((current) => current + 1)
    }
    setPotionNotice(potionMessage)
    addMessage(potionMessage)
    spawnParticles('spark', chestPosition.x, chestPosition.y, 12)
  }

  function isAdjacentTile(tile: string) {
    const adjacentTiles = [
      { x: player.x - 1, y: player.y },
      { x: player.x + 1, y: player.y },
      { x: player.x, y: player.y - 1 },
      { x: player.x, y: player.y + 1 },
    ]

    return adjacentTiles.some((position) => getTileAt(roomState, position.x, position.y) === tile)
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
      const normalizedCommand = commandInput.trim().toLowerCase()
      const result = runCommand(commandInput, { doorUnlocked, isFinalRoom, isNextToFinalGate })
      const openedLevelSelect = applyCommandEffects(result)

      if (normalizedCommand === 'telnet level2') {
        spawnParticles('spark', player.x, player.y, 8)
      }
      if (result.isTrap) {
        spawnParticles('spark', player.x, player.y, 16)
      }
      if (result.escaped) {
        setPlayerAnimation({ mode: 'victory', frame: 0, expiresAt: Date.now() + PLAYER_DURATIONS.victory })
        spawnParticles('glow', player.x, player.y, 12)
      }

      if (!openedLevelSelect) {
        setMode('normal')
      }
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

  function getPlayerSpriteClass() {
    const frameCount = PLAYER_FRAMES[playerAnimation.mode]
    const frame = (playerAnimation.frame % frameCount) + 1
    const baseClass = `tile-player-${playerAnimation.mode}-${frame}`
    return isDead ? `${baseClass} tile-player-dead` : baseClass
  }

  function getCellClass(tile: string, x: number, y: number, tileRoomId: RoomId = currentRoomId) {
    const tilePosition = { x, y }

    if (isRoom1SecondTeleporter(tileRoomId, tilePosition)) {
      return `tile-teleporter-${isRoom1SecondTeleporterReady(tileRoomId) ? 'green' : 'red'}`
    }

    if (tile === 'player') {
      return getPlayerSpriteClass()
    }

    if (tile === 'trainer') {
      return 'tile-trainer'
    }

    if (tile === 'shop') {
      return 'tile-weapon-shop'
    }

    if (tile === 'hidden') {
      return 'tile-hidden'
    }

    if (tile === 'special-block') {
      const isAnimating =
        movingSpecialBlock?.x === x && movingSpecialBlock?.y === y
      return `tile-special-block${isAnimating ? ' tile-special-block-moving' : ''}`
    }

    if (tile === 'teleporter-red' || tile === 'teleporter-green') {
      if (isLevel3TeleporterAt(tileRoomId, tilePosition)) {
        return 'tile-teleporter-green'
      }

      if (tileRoomId === ROOM2_ID) {
        return 'tile-teleporter-green'
      }

      try {
        if (isT1TeleporterAt(tileRoomId, tilePosition)) {
          const isReady = isT1TeleporterReady(tileRoomId, tilePosition)
          return `tile-teleporter-${isReady ? 'green' : 'red'}`
        }
      } catch (error) {
        console.error('[S1 debug] failed rendering T1 teleporter tile', {
          currentRoomId,
          tilePosition,
          error: error instanceof Error ? error.message : String(error),
        })
      }

      try {
        if (isRoomTransitionReturnTeleporterAt(tileRoomId, tilePosition)) {
          const isReady = isRoomTransitionReturnTeleporterReady(tileRoomId, tilePosition)
          return `tile-teleporter-${isReady ? 'green' : 'red'}`
        }
      } catch (error) {
        console.error('[S1 debug] failed rendering return teleporter tile', {
          currentRoomId,
          tilePosition,
          error: error instanceof Error ? error.message : String(error),
        })
      }

      try {
        if (isRoom3TransitionTeleporterAt(tileRoomId, tilePosition)) {
          const isReady = isRoom3TransitionTeleporterReady(tileRoomId, tilePosition)
          return `tile-teleporter-${isReady ? 'green' : 'red'}`
        }
      } catch (error) {
        console.error('[S1 debug] failed rendering room 3 transition teleporter tile', {
          currentRoomId,
          tilePosition,
          error: error instanceof Error ? error.message : String(error),
        })
      }

      try {
        if (isRoom3T3TeleporterAt(tileRoomId, tilePosition)) {
          const isReady = isRoom3T3TeleporterReady(tileRoomId, tilePosition)
          return `tile-teleporter-${isReady ? 'green' : 'red'}`
        }
      } catch (error) {
        console.error('[S1 debug] failed rendering room 3 T3 teleporter tile', {
          currentRoomId,
          tilePosition,
          error: error instanceof Error ? error.message : String(error),
        })
      }

      if (isRoom4T3TeleporterAt(tileRoomId, tilePosition)) {
        return 'tile-teleporter-green'
      }

      if (isRoom7T6TeleporterAt(tileRoomId, tilePosition)) {
        return 'tile-teleporter-green'
      }

      if (isRoom4Or5T4TeleporterAt(tileRoomId, tilePosition)) {
        return 'tile-teleporter-green'
      }

      if (isRoom1TopRightTeleporter(tileRoomId, tilePosition)) {
        return 'tile-teleporter-green'
      }

      if (isRoom1Room6Teleporter(tileRoomId, tilePosition)) {
        return 'tile-teleporter-green'
      }

      if (isRoom1Level2InactiveTeleporter(tileRoomId, tilePosition)) {
        return 'tile-teleporter-green'
      }

      if (tileRoomId === TRAINING_DOJO_ID && isSamePosition(tilePosition, TRAINING_DOJO_RETURN_TELEPORTER)) {
        return 'tile-teleporter-green'
      }

      if (isChallengeTeleporterAt(tileRoomId, tilePosition)) {
        return `tile-teleporter-${isChallengeTeleporterReady(tileRoomId) ? 'green' : 'red'}`
      }

      if (isRewardTeleporterAt(tileRoomId, tilePosition)) {
        return 'tile-teleporter-green'
      }

      if (isRoom6LevelSelectTeleporter(tileRoomId, tilePosition)) {
        return 'tile-teleporter-green'
      }

      if (isRoom1FirstTeleporter(tileRoomId, tilePosition)) {
        return `tile-teleporter-${isRoom1FirstTeleporterReady() ? 'green' : 'red'}`
      }

      if (isRoom1SecondTeleporter(tileRoomId, tilePosition)) {
        const isReady = isRoom1SecondTeleporterReady(tileRoomId)
        return `tile-teleporter-${isReady ? 'green' : 'red'}`
      }

      if (secretTeleporterInRoom1 && tileRoomId === 0 && isSamePosition(tilePosition, ROOM1_SECRET_TELEPORTER)) {
        return 'tile-teleporter-green'
      }

      if (
        (tileRoomId === ROOM6_ID && isSamePosition(tilePosition, ROOM6_T5_TELEPORTER)) ||
        (tileRoomId === ROOM6_ID && isSamePosition(tilePosition, ROOM6_T6_TELEPORTER))
      ) {
        return 'tile-teleporter-green'
      }

      return `tile-teleporter-${tile === 'teleporter-red' ? 'red' : 'green'}`
    }

    if (tile === 'key') {
      return 'tile-key'
    }

    if (tile === 'chest') {
      return 'tile-chest'
    }

    if (tile === 'final-altar') {
      return 'tile-final-altar'
    }

    if (tile === 'final-glow') {
      return 'tile-final-glow'
    }

    if (tile === 'final-rune') {
      return 'tile-final-rune'
    }

    if (tile === 'final-banner') {
      return 'tile-final-banner'
    }

    if (tile === 'final-gate') {
      return 'tile-final-gate'
    }

    if (tile === 'cat') {
      const isDefeated = isCatDefeated({ x, y })
      const hits = getCatHits({ x, y })
      if (isDefeated) {
        return 'tile-cat tile-cat-defeated tile-cat-hit-red'
      }
      if (hits >= CAT_HITS_TO_DISPEL) {
        return 'tile-cat tile-cat-defeated tile-cat-hit-red'
      }
      if (hits >= 2) {
        return 'tile-cat tile-cat-hit-orange'
      }
      if (hits === 1) {
        return 'tile-cat tile-cat-hit-blue'
      }
      return 'tile-cat'
    }

    if (tile === 'door-open') {
      if (isDoorLocked(tileRoomId, tilePosition)) {
        return 'tile-door-locked'
      }

      if (doorAnimation.state === 'opening') {
        return `tile-door-opening-${doorAnimation.frame + 1}`
      }

      if (doorAnimation.state === 'open') {
        return 'tile-door-open'
      }

      return 'tile-door-unlocked'
    }

    if (tile === 'door-locked') {
      if (!isDoorLocked(tileRoomId, tilePosition)) {
        if (doorAnimation.state === 'opening') {
          return `tile-door-opening-${doorAnimation.frame + 1}`
        }
        if (doorAnimation.state === 'open') {
          return 'tile-door-open'
        }
        return 'tile-door-unlocked'
      }
      return 'tile-door-locked'
    }

    return `tile-${tile}`
  }

  function getTileContent(tile: string) {
    return tile === 'shop' ? <span className="shop-counter-label">Shop</span> : null
  }

  function spawnParticles(type: ParticleType, tileX: number, tileY: number, count: number) {
    const tileSize = getTileSizeForRoom(currentRoomId)
    const baseX = tileX * tileSize
    const baseY = tileY * tileSize

    setParticles((current) => {
      const next = [...current]

      for (let index = 0; index < count; index += 1) {
        particleId.current += 1

        const isDebris = type === 'debris'
        const isGlow = type === 'glow'
        const isSpark = type === 'spark'
        const life = type === 'glow' ? 22 : type === 'spark' ? 24 : isDebris ? 20 : 16
        const speed =
          type === 'spark'
            ? 0.82
            : isDebris
              ? 0.42
              : isGlow
                ? 0.06
                : 0.3
        const size =
          type === 'spark'
            ? 4
            : isDebris
              ? 3
              : isGlow
                ? 5
                : 2
        const jitterX = Math.random() * 12 - 6
        const jitterY = Math.random() * 10 - 5
        const directionX =
          isGlow || isDebris || isSpark
            ? Math.random() * 0.5 - 0.25
            : Math.random() * 0.7 - 0.35
        const directionY =
          isGlow
            ? Math.random() * 0.1 - 0.03
            : isDebris
              ? Math.random() * 0.45 + 0.1
              : type === 'dust'
                ? Math.random() * -0.45 - 0.2
                : Math.random() * -0.6 - 0.1

        next.push({
          id: particleId.current,
          type,
          x: baseX + 12 + jitterX,
          y: baseY + 16 + jitterY,
          vx: directionX * speed,
          vy: directionY * speed,
          size,
          life,
          maxLife: life,
        })
      }

      return next.slice(-180)
    })
  }

  return (
    <section className="game-screen">
      <section className={`main-panel${isDojoRoom ? ' dojo-main-panel' : ''}${isFinalRoom ? ' final-main-panel' : ''}`} aria-label="Dungeon cell" ref={mainPanelRef}>
          {isDamageFlashActive ? <div className="damage-flash" aria-hidden="true" /> : null}
          {canUnlockDoor ? <div className="unlock-hint">Press U to unlock the door</div> : null}
          {canOpenChest ? <div className="unlock-hint chest-open-hint">Press U to open chest</div> : null}
          {isFinalRoom && isNextToFinalGate && !hasEscaped ? (
            <div className="unlock-hint final-gate-hint">Type :q to escape</div>
          ) : null}
          <div className="dojo-heart-hud" aria-label="Player hearts">
            {getHeartStates().map((heart, index) => (
              <span key={`heart-${index}`} className={`heart heart-${heart}`} aria-hidden="true" />
            ))}
            {equippedArmor ? (
              <span className="dojo-armor-status">{equippedArmor === 'quickdraw' ? 'QUICKDRAW' : 'ARMOR'}</span>
            ) : null}
          </div>
          {hasLearnedDojoMoves ? (
            <div
              className={`side-kick-cooldown${sideKickCooldownRemaining > 0 ? ' side-kick-cooldown-active' : ''}`}
              style={{
                ['--side-kick-progress']: `${Math.round((1 - sideKickCooldownProgress) * 360)}deg`,
              } as CSSProperties}
              aria-label="Side kick cooldown"
            >
              <span>S</span>
            </div>
          ) : null}
          {hasBow ? (
            <div
              className={`side-kick-cooldown bow-cooldown${bowCooldownRemaining > 0 ? ' side-kick-cooldown-active' : ''}`}
              style={{
                ['--side-kick-progress']: `${Math.round((1 - bowCooldownProgress) * 360)}deg`,
              } as CSSProperties}
              aria-label="Bow cooldown"
            >
              <span>B</span>
            </div>
          ) : null}
          {potionNotice ? (
            <div className="potion-notice">
              <span className={potionNotice.includes('gold') ? 'gold-coin-sprite' : 'heart-potion-sprite'} aria-hidden="true" />
              <span>{potionNotice}</span>
            </div>
          ) : null}
          {showInventory ? (
            <div className="inventory-popup" role="dialog" aria-label="Inventory">
              <div className="inventory-title">{showGearDetails ? 'GEAR' : 'INVENTORY'}</div>
              {showGearDetails ? (
                <>
                  <div className={`inventory-row${selectedGearItem === 0 ? ' inventory-row-selected' : ''}`}>
                    <span className="inventory-cursor">{selectedGearItem === 0 ? '>' : ' '}</span>
                    <span className="inventory-armor-icon" aria-hidden="true">A</span>
                    <span>Cat armor</span>
                    <strong>{hasCatArmor ? (equippedArmor === 'cat' ? 'EQUIPPED' : 'UNEQUIPPED') : 'LOCKED'}</strong>
                  </div>
                  <div className={`inventory-row${selectedGearItem === 1 ? ' inventory-row-selected' : ''}`}>
                    <span className="inventory-cursor">{selectedGearItem === 1 ? '>' : ' '}</span>
                    <span className="inventory-armor-icon" aria-hidden="true">Q</span>
                    <span>{QUICKDRAW_ARMOR_NAME}</span>
                    <strong>{hasQuickdrawArmor ? (equippedArmor === 'quickdraw' ? 'EQUIPPED' : 'UNEQUIPPED') : 'LOCKED'}</strong>
                  </div>
                  <div className={`inventory-row${selectedGearItem === 2 ? ' inventory-row-selected' : ''}`}>
                    <span className="inventory-cursor">{selectedGearItem === 2 ? '>' : ' '}</span>
                    <span className="bow-sprite" aria-hidden="true">B</span>
                    <span>Bow</span>
                    <strong>{hasBow ? (equippedWeapon === 'bow' ? 'EQUIPPED' : 'UNEQUIPPED') : 'LOCKED'}</strong>
                  </div>
                  {gearInfoMessage ? <div className="inventory-info">{gearInfoMessage}</div> : null}
                  <div className="inventory-prompt">Use h j k l to choose • Press m to read • Press Enter to equip • Press x to exit</div>
                </>
              ) : (
                <>
                  <div className={`inventory-row${selectedInventoryItem === 0 ? ' inventory-row-selected' : ''}`}>
                    <span className="inventory-cursor">{selectedInventoryItem === 0 ? '>' : ' '}</span>
                    <span className="heart-potion-sprite" aria-hidden="true" />
                    <span>Heart potion</span>
                    <strong>{heartPotions}</strong>
                  </div>
                  <div className={`inventory-row${selectedInventoryItem === 1 ? ' inventory-row-selected' : ''}`}>
                    <span className="inventory-cursor">{selectedInventoryItem === 1 ? '>' : ' '}</span>
                    <span className="inventory-armor-icon" aria-hidden="true">A</span>
                    <span>Armor</span>
                    <strong>{equippedArmor === 'quickdraw' ? 'Q' : equippedArmor === 'cat' ? 'CAT' : hasCatArmor || hasQuickdrawArmor ? 'OWNED' : 'NO'}</strong>
                  </div>
                  <div className={`inventory-row${selectedInventoryItem === 2 ? ' inventory-row-selected' : ''}`}>
                    <span className="inventory-cursor">{selectedInventoryItem === 2 ? '>' : ' '}</span>
                    <span className="inventory-more-icon" aria-hidden="true">+</span>
                    <span>See gear</span>
                    <strong>ENTER</strong>
                  </div>
                  <div className="inventory-row">
                    <span className="inventory-cursor"> </span>
                    <span className="tile tile-key tile-legend" aria-hidden="true" />
                    <span>Key</span>
                    <strong>{keyCount}</strong>
                  </div>
                  <div className="inventory-row">
                    <span className="inventory-cursor"> </span>
                    <span className="gold-coin-sprite" aria-hidden="true" />
                    <span>Gold coins</span>
                    <strong>{goldCoins}</strong>
                  </div>
                  <div className="inventory-prompt">Use h j k l to choose • Press u/Enter to use • Press x to exit</div>
                </>
              )}
            </div>
          ) : null}
          {showShop ? (
            <div className="shop-popup" role="dialog" aria-label="Weapon shop">
              <div className="shop-title">🏹 WEAPON SHOP</div>
              <div className="shop-speech">what do you wan't to buy?</div>
              {shopMessage ? <div className="shop-message">{shopMessage}</div> : null}
              <div className="shop-items">
                <button className={`shop-item${selectedShopItem === 0 ? ' shop-item-selected' : ''}${hasBow ? ' shop-item-out-of-stock' : ''}`} type="button">
                  <span className="shop-cursor">{selectedShopItem === 0 ? '>' : ' '}</span>
                  <span className="bow-sprite" aria-hidden="true">🏹</span>
                  <span>{hasBow ? 'Out of stock' : 'Press Enter to buy'}</span>
                  <span className="shop-price">
                    <span className="gold-coin-sprite" aria-hidden="true" />
                    <strong>15</strong>
                  </span>
                </button>
                <button className={`shop-item${selectedShopItem === 1 ? ' shop-item-selected' : ''}`} type="button">
                  <span className="shop-cursor">{selectedShopItem === 1 ? '>' : ' '}</span>
                  <span className="heart-potion-sprite" aria-hidden="true" />
                  <span>Press Enter to buy</span>
                  <span className="shop-price">
                    <span className="gold-coin-sprite" aria-hidden="true" />
                    <strong>3</strong>
                  </span>
                </button>
              </div>
              <div className="shop-prompt">Use h j k l to move and press Enter to select • Press x to exit</div>
            </div>
          ) : null}
          {isDead ? (
            <div className="death-popup" role="dialog" aria-label="Restart game">
              <div className="death-popup-title">You were defeated</div>
              <div className="death-popup-prompt">Press R to restart the game</div>
            </div>
          ) : null}
          {hasEscaped && isFinalRoom ? (
            <div className="finale-popup" role="dialog" aria-label="Game complete">
              <div className="finale-popup-kicker">:q accepted</div>
              <div className="finale-popup-title">You escaped Dungeon of Vim</div>
              <p>The last gate obeys. The terminal goes quiet, and the path outside is yours.</p>
            </div>
          ) : null}
          {mode === 'levelSelect' ? (
            <div
              className="level-select-screen"
              style={{
                zIndex: 5,
                position: 'absolute',
                inset: '10%',
                background: 'rgba(5, 18, 10, 0.95)',
                border: '1px solid var(--term-border-strong)',
                padding: '18px',
                color: 'var(--term-text)',
                fontFamily: 'var(--font-stack)',
                boxShadow: '0 0 24px rgba(0,0,0,0.65)',
                overflow: 'auto',
              }}
            >
              <h2 style={{ margin: '0 0 12px', color: 'var(--term-text-soft)', letterSpacing: '0.08em' }}>
                {LEVEL_SELECT_DEFAULT_TEXT}
              </h2>
              <p style={{ margin: '0 0 10px' }}>Select a level:</p>
              <div style={{ marginBottom: '10px' }}>
                {getVisibleLevelMenuLevels().map((level) => {
                  const locked = !isLevelUnlocked(level)
                  const isSelected = selectedLevel === level
                  return (
                    <div
                      key={level}
                      style={{
                        whiteSpace: 'pre',
                        color: locked ? 'var(--term-amber)' : 'var(--term-text)',
                        marginBottom: '4px',
                        textTransform: 'uppercase',
                        opacity: locked ? 0.8 : 1,
                      }}
                    >
                      {isSelected ? '>' : ' '} {`Level ${level} ${locked ? '(Locked)' : '(Unlocked)'}`}
                    </div>
                  )
                })}
              </div>
              <p style={{ margin: 0 }}>
                {shouldChooseRoomAfterLevelSelect
                  ? 'Use h j k l to move • Enter to choose a room • Escape to cancel'
                  : 'Use h j k l to move • Enter to start selected level'}
              </p>
            </div>
          ) : null}
          {mode === 'roomSelect' ? (
            <div
              className="level-select-screen"
              style={{
                zIndex: 5,
                position: 'absolute',
                inset: '10%',
                background: 'rgba(5, 18, 10, 0.95)',
                border: '1px solid var(--term-border-strong)',
                padding: '18px',
                color: 'var(--term-text)',
                fontFamily: 'var(--font-stack)',
                boxShadow: '0 0 24px rgba(0,0,0,0.65)',
                overflow: 'auto',
              }}
            >
              <h2 style={{ margin: '0 0 12px', color: 'var(--term-text-soft)', letterSpacing: '0.08em' }}>
                SECRET ROOM SKIP
              </h2>
              <p style={{ margin: '0 0 10px' }}>{`Level ${getActiveRoomSelectLevel()} rooms:`}</p>
              <div style={{ marginBottom: '10px' }}>
                {getRoomOptionsForCurrentLevel().map((roomOption, index) => {
                  const isSelected = selectedRoomOption === index
                  return (
                    <div
                      key={`${roomOption.roomId}-${roomOption.label}`}
                      style={{
                        whiteSpace: 'pre',
                        color: 'var(--term-text)',
                        marginBottom: '4px',
                        textTransform: 'uppercase',
                      }}
                    >
                      {isSelected ? '>' : ' '} {roomOption.label}
                    </div>
                  )
                })}
              </div>
              <p style={{ margin: 0 }}>
                Use h j k l to move • Enter to teleport • Escape to cancel
              </p>
            </div>
          ) : null}
          <div
            className="ascii-map tile-map"
            role="img"
            style={{
              width: `${viewportWidthPx}px`,
              height: `${viewportHeightPx}px`,
              ['--tile-size']: `${currentTileSize}px`,
              transform: `scale(${mapScale})`,
              transformOrigin: 'top left',
            } as CSSProperties}
            aria-label="Dungeon map"
          >
            {isTransitioningRooms ? (
              <div
                className="room-transition-track"
                style={{
                  display: 'flex',
                  flexDirection: isTransitionVertical ? 'column' : 'row',
                  width: `${transitionTrackWidthPx}px`,
                  height: `${transitionTrackHeightPx}px`,
                  transform: isTransitionVertical ? `translateY(${transitionOffsetPx}px)` : `translateX(${transitionOffsetPx}px)`,
                  transition: `transform ${ROOM_TRANSITION_DURATION}ms linear`,
                }}
              >
                {transitionRows.map((rows, roomIndex) => {
                  const transitionRoomId = roomIndex === 0 ? transitionFromRoom : transitionToRoom
                  const transitionRoomTileSize = getTileSizeForRoom(transitionRoomId)
                  const transitionColumns = rows[0]?.length ?? mapColumns
                  return (
                    <div
                      key={roomIndex}
                      className="room-transition-room"
                    style={{
                      ['--tile-size']: `${transitionRoomTileSize}px`,
                      width: `${transitionColumns * transitionRoomTileSize}px`,
                      height: `${rows.length * transitionRoomTileSize}px`,
                    } as CSSProperties}
                    >
                      <div
                      className={`tile-grid${transitionRoomId === TRAINING_DOJO_ID ? ' dojo-tile-grid' : ''}${transitionRoomId === ROOM3_LEVEL5_ID ? ' final-tile-grid' : ''}`}
                        style={{ gridTemplateColumns: `repeat(${transitionColumns}, ${transitionRoomTileSize}px)` }}
                      >
                        {rows.flatMap((row, y) =>
                          row.map((tile, x) => (
                            <span
                              key={`${roomIndex}-${x}-${y}`}
                              className={`tile ${getCellClass(tile, x, y, transitionRoomId)}`}
                            >
                              {getTileContent(tile)}
                            </span>
                          )),
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className={`tile-grid${currentRoomId === TRAINING_DOJO_ID ? ' dojo-tile-grid' : ''}${isFinalRoom ? ' final-tile-grid' : ''}`} style={{ gridTemplateColumns: `repeat(${mapColumns}, ${currentTileSize}px)` }}>
                {mapRows.flatMap((row, y) =>
                  row.map((tile, x) => (
                    <span key={`${x}-${y}`} className={`tile ${getCellClass(tile, x, y, currentRoomId)}`}>
                      {getTileContent(tile)}
                    </span>
                  )),
                )}
              </div>
            )}
            <div className="arrow-layer" aria-hidden="true">
              {arrowShots.flatMap((shot) =>
                shot.path.slice(1).map((point, index) => {
                  const previousPoint = shot.path[index]
                  const dx = point.x - previousPoint.x
                  const dy = point.y - previousPoint.y

                  return (
                    <span
                      key={`${shot.id}-${index}`}
                      className="arrow-shot"
                      style={{
                        left: `${previousPoint.x * currentTileSize + currentTileSize * 0.5}px`,
                        top: `${previousPoint.y * currentTileSize + currentTileSize * 0.5}px`,
                        ['--arrow-dx']: `${dx * currentTileSize}px`,
                        ['--arrow-dy']: `${dy * currentTileSize}px`,
                        ['--arrow-angle']: `${Math.atan2(dy, dx)}rad`,
                        ['--arrow-delay']: `${index * 90}ms`,
                      } as CSSProperties}
                    />
                  )
                }),
              )}
            </div>
            <div className="particle-layer" aria-hidden="true">
              {particles.map((particle) => (
                <span
                  key={particle.id}
                  className={`particle particle-${particle.type}`}
                  style={{
                    left: `${particle.x}px`,
                    top: `${particle.y}px`,
                    width: `${particle.size}px`,
                    height: `${particle.size}px`,
                    opacity: particle.life / particle.maxLife,
                    transform: `scale(${1 + ((particle.maxLife - particle.life) * 0.012)})`,
                  }}
                />
              ))}
            </div>
          </div>
          {dojoCutsceneStep !== null ? (
            <div className="dojo-dialogue" role="dialog" aria-label="Trainer dialogue">
              <div className="dojo-dialogue-speaker">TRAINER</div>
              <p>{DOJO_DIALOGUE[dojoCutsceneStep]}</p>
              <div className="dojo-dialogue-prompt">Press Enter to continue</div>
            </div>
          ) : null}
          {rewardDialogueStep !== null ? (
            <div className="dojo-dialogue" role="dialog" aria-label="Armor master dialogue">
              <div className="dojo-dialogue-speaker">ARMOR MASTER</div>
              <p>{REWARD_DIALOGUE[rewardDialogueStep]}</p>
              <div className="dojo-dialogue-prompt">Press Enter to continue</div>
            </div>
          ) : null}
        <div className="legend" ref={legendRef}>
          <span className="legend-item">
            <span className="tile tile-player-idle-1 tile-legend" /> You
          </span>
          <span className="legend-item">
            <span className="tile tile-floor tile-legend" /> Floor
          </span>
          <span className="legend-item">
            <span className="tile tile-wall tile-legend" /> Wall
          </span>
          <span className="legend-item">
            <span className="tile tile-teleporter-red tile-legend" /> Teleporter (locked)
          </span>
          <span className="legend-item">
            <span className="tile tile-teleporter-green tile-legend" /> Teleporter (ready)
          </span>
          <span className="legend-item">
            <span className="tile tile-key tile-legend" /> Key
          </span>
          <span className="legend-item">
            <span className="tile tile-cat tile-legend" /> Cat
          </span>
          <span className="legend-item">
            <span className="tile tile-door-locked tile-legend" /> Locked door
          </span>
          <span className="legend-item">
            <span className="tile tile-door-open tile-legend" /> Door
          </span>
        </div>
      </section>
      <section className="side-column">
        <ObjectivePanel />
        <HelpPanel showHelp={showHelp} playerHealth={playerHealth} messages={messages} />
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

function getMovement(key: string): Movement | null {
  const lowered = key.toLowerCase()
  const base =
    lowered === 'h' ? { x: -1, y: 0 } : lowered === 'j' ? { x: 0, y: 1 } : lowered === 'k' ? { x: 0, y: -1 } : lowered === 'l' ? { x:
    1, y: 0 } : null

  if (!base) return null
  return { ...base, isRun: lowered !== key && key.length === 1 }
}
