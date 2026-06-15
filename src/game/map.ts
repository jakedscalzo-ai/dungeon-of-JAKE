import type { Position } from './types'

export const ROOM1_ID = 1
export const ROOM2_ID = -1
export const ROOM2_ABOVE_ID = ROOM2_ID
export const ROOM3_ID = -2
export const ROOM4_ID = 4

export const ROOM3_KEY_SPAWN = { x: 13, y: 3 }
export const ROOM3_WALL_AFTER_KEY_TILE = { x: 6, y: 10 }
export const ROOM3_DOOR_POSITION = { x: 9, y: 1 }
export const ROOM3_RETURN_TELEPORTER = { x: 1, y: 1 }
export const ROOM3_T3_TELEPORTER = { x: 1, y: 7 }

type Teleporter = {
  from: Position
  toRoom: number
  target: Position
  id: 'T1' | 'T2' | 'T3'
}

export type RoomTemplate = {
  id: number
  layout: string[]
  startPosition: Position
  mousePosition?: Position
  catPosition?: Position
  teleporters?: Teleporter[]
}

const ROOM1_TEMPLATE: RoomTemplate = {
  id: ROOM1_ID,
  layout: [
    '#################',
    '#@...#...T...D...#',
    '#.##..#..#......#',
    '#......M.#......#',
    '#..#............#',
    '#################',
  ],
  startPosition: { x: 1, y: 1 },
  mousePosition: { x: 7, y: 3 },
  teleporters: [{ from: { x: 9, y: 1 }, toRoom: ROOM3_ID, target: { x: 1, y: 1 }, id: 'T2' }],
}

export const ROOM2_TEMPLATE: RoomTemplate = {
  id: ROOM2_ID,
  layout: [
    '#############',
    '#...........#',
    '#...........#',
    '#...........#',
    '#...........#',
    '#############',
  ],
  startPosition: { x: 1, y: 1 },
}

const ROOM3_TEMPLATE: RoomTemplate = {
  id: ROOM3_ID,
  layout: [
    '#################',
    '#T...#...D...#..#',
    '#...............#',
    '#.........C.....#',
    '#..####.........#',
    '#...#...#.......#',
    '#...#...#.......#',
    '#T..............#',
    '#...............#',
    '#...#...#.......#',
    '#...............#',
    '#################',
  ],
  catPosition: { x: 10, y: 3 },
  teleporters: [
    { from: ROOM3_RETURN_TELEPORTER, toRoom: ROOM1_ID, target: { x: 1, y: 1 }, id: 'T2' },
    { from: ROOM3_T3_TELEPORTER, toRoom: ROOM4_ID, target: { x: 1, y: 1 }, id: 'T3' },
  ],
  startPosition: { x: 1, y: 1 },
}

const ROOM4_TEMPLATE: RoomTemplate = {
  id: ROOM4_ID,
  layout: [
    '#################',
    '#T..............#',
    '#...............#',
    '#...............#',
    '#...............#',
    '#################',
  ],
  startPosition: { x: 1, y: 1 },
  teleporters: [{ from: { x: 1, y: 1 }, toRoom: ROOM3_ID, target: { x: 1, y: 1 }, id: 'T3' }],
}

const ROOM_SOURCE: Record<number, RoomTemplate> = {
  [ROOM1_ID]: ROOM1_TEMPLATE,
  [ROOM2_ID]: ROOM2_TEMPLATE,
  [ROOM3_ID]: ROOM3_TEMPLATE,
  [ROOM4_ID]: ROOM4_TEMPLATE,
}

export const startPosition = ROOM1_TEMPLATE.startPosition
export const mousePosition = ROOM1_TEMPLATE.mousePosition ?? { x: 1, y: 1 }

export function getRoomTemplate(roomId: number) {
  return ROOM_SOURCE[roomId] ?? ROOM1_TEMPLATE
}

export function getRoomStartPosition(roomId: number) {
  return getRoomTemplate(roomId).startPosition
}

export function getMousePosition(roomId: number) {
  return getRoomTemplate(roomId).mousePosition
}

export function getCatPosition(roomId: number) {
  return getRoomTemplate(roomId).catPosition
}

export function getTeleporterDestination(roomId: number, position: Position) {
  return getRoomTemplate(roomId).teleporters?.find((teleporter) => isSamePosition(teleporter.from, position))
}

export function isSamePosition(first: Position, second: Position) {
  return first.x === second.x && first.y === second.y
}

type WallContext = {
  room1DoorUnlocked: boolean
  room3DoorUnlocked: boolean
  room3WallAfterKeyPlaced: boolean
}

export function isWall(roomId: number, position: Position, context: WallContext) {
  const template = getRoomTemplate(roomId)
  const row = template.layout[position.y]
  if (!row || position.x < 0 || position.x >= row.length) return true

  const cell = row[position.x]

  if (cell === '#') return true
  if (roomId === ROOM1_ID && cell === 'D' && !context.room1DoorUnlocked) return true
  if (roomId === ROOM3_ID && cell === 'D' && !context.room3DoorUnlocked) return true
  if (roomId === ROOM3_ID && isSamePosition(position, ROOM3_WALL_AFTER_KEY_TILE) && context.room3WallAfterKeyPlaced) {
    return true
  }

  return false
}

type DrawMapState = {
  mouseHealth: number
  room3CatAlive: boolean
  room3KeyAvailable: boolean
  room3DoorUnlocked: boolean
  room3WallAfterKeyPlaced: boolean
}

export function drawMap(roomId: number, player: Position, state: DrawMapState) {
  const template = getRoomTemplate(roomId)

  return template.layout
    .map((row, y) =>
      [...row]
        .map((cell, x) => {
          if (player.x === x && player.y === y) return '@'
          if (cell === 'M' && state.mouseHealth <= 0) return 'm'
          if (roomId === ROOM1_ID && cell === 'D' && state.mouseHealth <= 0) return 'O'
          if (roomId === ROOM1_ID && isSamePosition({ x, y }, template.startPosition)) return '.'

          if (roomId === ROOM3_ID) {
            if (isSamePosition({ x, y }, ROOM3_KEY_SPAWN) && state.room3KeyAvailable && state.room3CatAlive === false) {
              return 'K'
            }

            if (isSamePosition({ x, y }, ROOM3_WALL_AFTER_KEY_TILE) && state.room3WallAfterKeyPlaced) {
              return '#'
            }

            if (isSamePosition({ x, y }, ROOM3_DOOR_POSITION) && state.room3DoorUnlocked) {
              return '.'
            }
          }

          if (isSamePosition({ x, y }, ROOM3_DOOR_POSITION) && state.room3DoorUnlocked === false && roomId === ROOM3_ID) {
            return 'D'
          }

          if (roomId === ROOM3_ID && isSamePosition({ x, y }, template.catPosition ?? { x: -1, y: -1 }) && !state.room3CatAlive) {
            return '.'
          }

          return cell
        })
        .join(''),
    )
    .join('\n')
}
