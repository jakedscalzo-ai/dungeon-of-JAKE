import type { Position } from './types'

export type RawTile = string

export type TileType =
  | 'player'
  | 'wall'
  | 'floor'
  | 'hidden'
  | 'door-locked'
  | 'door-open'
  | 'special-block'
  | 'teleporter-red'
  | 'teleporter-green'
  | 'key'
  | 'cat'
  | 'trainer'
  | 'shop'
  | 'chest'
  | 'final-altar'
  | 'final-glow'
  | 'final-rune'
  | 'final-banner'
  | 'final-gate'

export type DungeonMap = RawTile[][]
export type RoomId = number

const ROOM_MAX_COLUMNS = 23

type TeleporterName = 'T1' | 'T2' | 'T3' | 'T4' | 'T5' | 'T6'
type TeleporterDestination = {
  targetRoom: RoomId
  targetEntrance: Position
  direction?: 'left' | 'right' | 'up' | 'down'
}
type RoomTemplate = {
  source: string[]
  teleporterPositions: Partial<Record<TeleporterName, Position>>
  teleporterDestinations: Partial<Record<TeleporterName, TeleporterDestination>>
  start: Position
}

const ROOM2_ABOVE_ID = -2
export const ROOM4_ID = -3
export const ROOM5_ID = -4
export const ROOM6_ID = -5
export const ROOM7_ID = -6
export const ROOM8_ID = -7
export const ROOM9_ID = -8
export const ROOM1_LEVEL2_ID = -9
export const TRAINING_DOJO_ID = -10
export const DOJO_CHALLENGE_ID = -11
export const DOJO_HARD_CHALLENGE_ID = -12
export const DOJO_FAST_CHALLENGE_ID = -13
export const DOJO_REWARD_ID = -14
export const DOJO_GAUNTLET_ID = -15
export const DOJO_FINAL_REWARD_ID = -16
export const ROOM1_LEVEL3_ID = -17
export const ROOM2_LEVEL3_ID = -18
export const ROOM3_LEVEL3_ID = -19
export const ROOM4_LEVEL3_ID = -20
export const ROOM5_LEVEL3_ID = -21
export const ROOM6_LEVEL3_ID = -22
export const ROOM1_LEVEL4_ID = -23
export const ROOM2_LEVEL4_ID = -24
export const ROOM3_LEVEL4_ID = -25
export const ROOM4_LEVEL4_ID = -26
export const ROOM1_LEVEL5_ID = -27
export const ROOM2_LEVEL5_ID = -28
export const ROOM3_LEVEL5_ID = -29

// Teleporter legend coordinates (room-local):
// Room 1: T5 is at (2, 13), T6 is at (20, 3). T2 is dynamic at (15, 5) and appears only after entering Room 1 from Room 2.
// Room 6: T6 is at (15, 17), return to Room 7.
// Room 8: T1 is at (10, 5), return to Room 6/9 depending on destination setup.
// Room 2: T1 is at (17, 2), T2 is at (11, 9).
// Room 3: T3 is at (1, 7), and T2 return is at (1, 1).
// Room 4: T4 is at (8, 3), T3 return is at (21, 11).
// Room 5: T4 is at (1, 3).
export const ROOM2_ABOVE_RETURN_TELEPORTER: Position = { x: 1, y: 1 }
export const ROOM2_ABOVE_SECOND_TELEPORTER: Position = { x: 1, y: 7 }
const ROOM4_T3_RETURN_TARGET_IN_ROOM1: Position = { x: 18, y: 1 }
export const ROOM2_TO_ROOM1_TELEPORT_TARGET: Position = { x: 1, y: 1 }
export const ROOM2_MIDDLE_TELEPORTER_TARGET: Position = { x: 10, y: 12 }
export const ROOM2_TOP_RIGHT_TELEPORTER_TARGET: Position = { x: 7, y: 7 }
export const ROOM3_T2_TO_ROOM1_TARGET: Position = { x: 16, y: 5 }
export const ROOM1_ALWAYS_READY_TELEPORTER: Position = { x: 17, y: 2 }
export const ROOM1_ROOM6_TELEPORTER: Position = { x: 20, y: 3 }
export const ROOM1_LEVEL2_INACTIVE_TELEPORTER: Position = { x: 1, y: 16 }
export const TRAINING_DOJO_RETURN_TELEPORTER: Position = { x: 18, y: 9 }
export const DOJO_CHALLENGE_TELEPORTER: Position = { x: 19, y: 7 }
export const DOJO_HARD_CHALLENGE_TELEPORTER: Position = { x: 22, y: 1 }
export const DOJO_FAST_CHALLENGE_TELEPORTER: Position = { x: 24, y: 7 }
export const DOJO_REWARD_RETURN_TELEPORTER: Position = { x: 16, y: 4 }
export const DOJO_GAUNTLET_TELEPORTER: Position = { x: 33, y: 13 }
export const DOJO_FINAL_REWARD_TELEPORTER: Position = { x: 18, y: 5 }
export const ROOM1_LEVEL3_EXIT_TELEPORTER: Position = { x: 34, y: 18 }
export const ROOM2_LEVEL3_EXIT_TELEPORTER: Position = { x: 20, y: 17 }
export const ROOM3_LEVEL3_EXIT_TELEPORTER: Position = { x: 13, y: 3 }
export const ROOM4_LEVEL3_EXIT_TELEPORTER: Position = { x: 9, y: 7 }
export const ROOM5_LEVEL3_EXIT_TELEPORTER: Position = { x: 13, y: 9 }
export const ROOM6_LEVEL3_LEVEL_SELECT_TELEPORTER: Position = { x: 43, y: 19 }
export const ROOM4_LEVEL4_LEVEL_SELECT_TELEPORTER: Position = { x: 10, y: 4 }
export const ROOM1_LEVEL_1_START: Position = { x: 1, y: 1 }
export const ROOM1_ID: RoomId = 0
const ROOM6_WIDTH = 27
const ROOM6_HEIGHT = 21
const ROOM6_START: Position = { x: 1, y: 1 }
export const ROOM6_T5_TELEPORTER: Position = { x: ROOM6_WIDTH - 2, y: ROOM6_HEIGHT - 2 }
export const ROOM6_T6_TELEPORTER: Position = { x: 15, y: 17 }
const ROOM7_START: Position = { x: 1, y: 1 }
export const ROOM7_T6_TELEPORTER: Position = { x: 5, y: 5 }
const ROOM8_START: Position = { x: 1, y: 1 }
export const ROOM8_T1_TELEPORTER: Position = { x: 10, y: 5 }
const ROOM9_START: Position = { x: 1, y: 1 }
const ROOM9_RETURN_TELEPORTER: Position = { x: 37, y: 23 }
const ROOM4_START: Position = { x: 1, y: 1 }
const ROOM4_T3_RETURN_TELEPORTER: Position = { x: 21, y: 11 }
const ROOM4_T4_TELEPORTER: Position = { x: 8, y: 3 }
const ROOM4_T4_ROOM5_TARGET: Position = { x: 1, y: 1 }
const ROOM5_START: Position = { x: 3, y: 1 }
const ROOM5_T4_RETURN_TELEPORTER: Position = { x: 1, y: 3 }
export const ROOM2_ID = -1
export const ROOM3_ID = ROOM2_ABOVE_ID

const ROOM4_LAYOUT: string[] = [
  '#######################',
  '#@....#......#.....#..#',
  '#.###.#.####.#.#####..#',
  '#...#.#.T..#.#.....#..#',
  '###.#.####.#.#####.#..#',
  '#...#......#.....#.#..#',
  '#.########.#####.#.#..#',
  '#.#......#.....#.#.#..#',
  '#.#.####.#####.#.#.#..#',
  '#.#....#.....#.#...#..#',
  '#.####.#####.#.#####..#',
  '#......#.....#.....D.T#',
  '#######################',
]

const ROOM5_LAYOUT: string[] = [
  '#####',
  '#@..#',
  '#.K.#',
  '#T..#',
  '#####',
]

const ROOM7_LAYOUT: string[] = [
  '#######',
  '#@....#',
  '#.....#',
  '#..K..#',
  '#.....#',
  '#....T#',
  '#######',
]

const ROOM8_LAYOUT: string[] = [
  '#####################',
  '#@..................#',
  '#.###.#....#....#...#',
  '#..K#.#....#....#...#',
  '#...#.#D####.#..#...#',
  '#...#.#..T.#.#..#...#',
  '#...#.#....#.#..#...#',
  '#...#.#....#.#..#...#',
  '#...#.#....#.#..#...#',
  '#...#.#....#.#..#...#',
  '#...#.#....#.#..#...#',
  '#...#.#....#.#..#...#',
  '#...#.#....#.#..#...#',
  '#...#.#....#.#..#...#',
  '#####################',
]

const ROOM9_LAYOUT: string[] = [
  '#########################################',
  '#@....#.............#.............#.....#',
  '#.###.#.###########.#.###########.#.###.#',
  '#.....#.......#.....#.....#.......#.....#',
  '#.###########.#.#########.#.###########.#',
  '#.............#.........#.#.............#',
  '#####.###############.#.#.#############.#',
  '#.....#...............#.#...............#',
  '#.###.#.###############.###############.#',
  '#.#...#.......#.................#.......#',
  '#.#.#########.#.###############.#.#####.#',
  '#.#.........#.#.#.............#.#.....#.#',
  '#.#########.#.#.#.###########.#.#####.#.#',
  '#...........#.#.#...........#.#.....#.#.#',
  '#############.#.###########.#.#####.#.#.#',
  '#.............#.............#.....#.#.#.#',
  '#.###############################.#.#.#.#',
  '#.#...............................#.#.#.#',
  '#.#.#############################.#.#.#.#',
  '#.#...............................#.#.#.#',
  '#.#.#############################.#.#.#.#',
  '#.#.................................#.#.#',
  '#.###################################.#.#',
  '#....................................T#.#',
  '#########################################',
]

const ROOM1_LAYOUT: string[] = [
  '######################',
  '#@.....#........##...#',
  '#..#...#..##....##...#',
  '#..............###..T#',
  '#..##.........########',
  '#########.....#.#',
  '#.............#.#',
  '#.............#.#',
  '#.............#.#',
  '#.....##......#.#',
  '###C.SQQS.....#.#',
  '###.#SQS......#.#',
  '##..##Q#....###.#',
  '##T##.K.S..D....#',
  '#################',
]

const ROOM2_LAYOUT: string[] = [
  '############################',
  '#@.............#.....#....#',
  '#..............#.T...D..K.#',
  '#..............#.....#....#',
  '#.....C........#########D##',
  '#................C...#....#',
  '###D############.....#.C..#',
  '#.....#.....#...#D####....#',
  '#...#.#.....#.#......#....#',
  '#.....#....T#.#.#..#.#....#',
  '#..##########.#..#...#....#',
  '#..#.#.K#...#K#.#...K#....#',
  '#..#..S.#...#############D##',
  '#..#...##.#......#...#.....#',
  '#..D.#..D......#...#.......#',
  '############################',
]

const ROOM1_LEVEL2_LAYOUT: string[] = [
  '################################',
  '#@...#..........D........#..#.K#',
  '#....#..........#####........#.#',
  '#....#...C..........#.#.....#..#',
  '#.C..#..............#...#.#....#',
  '#....#..............##.#..#..#.#',
  '####D#..............#....#..#..#',
  '#....#..............#.#..#.....#',
  '#....##D#############..#...#..##',
  '#.##.#..............##...#..##K.',
  '###....#.....C........##.#.#..#..#',
  '#......#..............#...#..##..#',
  '#.###################D##....#..#.#',
  '#.....................#.#..#.#...#',
  '#####.................#...#.#.#.##',
  '####K..#######.........#..#.......#',
  '#T.####..K....##########D#...#..#.#',
  '#..D................D......#....#.#',
  '###################################',
]

const TRAINING_DOJO_LAYOUT: string[] = [
  '####################',
  '#@...A.............#',
  '#..................#',
  '#..C...............#',
  '#..................#',
  '#..............C...#',
  '#..................#',
  '#....############..#',
  '#..................#',
  '#.................T#',
  '####################',
]

const DOJO_CHALLENGE_LAYOUT: string[] = [
  '#####################',
  '#@....#.........C...#',
  '#.###.#.#######.###.#',
  '#...#.#.....C...#...#',
  '###.#.#####.#####.#.#',
  '#...#.....#.......#.#',
  '#.#######.#######.#.#',
  '#.....C...........#T#',
  '#####################',
]

const DOJO_HARD_CHALLENGE_LAYOUT: string[] = [
  '########################',
  '#@....#.....C.....#...T#',
  '#.##..#.#########.#.####',
  '#..#..#.....C.....#....#',
  '##.#.#######.#########.#',
  '#..#.......#.....C.....#',
  '#.#######.#####.#####..#',
  '#.....C................#',
  '########################',
]

const DOJO_FAST_CHALLENGE_LAYOUT: string[] = [
  '##########################',
  '#@....#....C....#....C...#',
  '#.##.###.#####.###.#######',
  '#..#.....#...#.....C.....#',
  '##.#####C#.#.###########.#',
  '#..C.....#.#.....C.......#',
  '#.########.#####.#####.#.#',
  '#..C..C..............#..T#',
  '##########################',
]

const DOJO_REWARD_LAYOUT: string[] = [
  '##################',
  '#@...............#',
  '#......A.........#',
  '#....B...........#',
  '#...............T#',
  '##################',
]

const DOJO_GAUNTLET_LAYOUT: string[] = [
  '####################################',
  '#@....#......C.........#.......C..##',
  '#.##..#.########.#######.#####.##.##',
  '#..#..#....C.....#.....#.....#....##',
  '##.#.#####.#####.#.###.#####.###..##',
  '#..#.....#.....#.#...#.....C...#..##',
  '#.#####..#####.#.###.#########.#..##',
  '#.....C........#.....C.........#..##',
  '#.###########.#######.#####.####..##',
  '#.......#.....C.....#.....#.......##',
  '#.#####.#.#########.#####.#.########',
  '#...C...#.....#.....#.....#.......##',
  '###.#########.#.#####.#########.#.##',
  '#.....C...............C.........#T##',
  '####################################',
]

const DOJO_FINAL_REWARD_LAYOUT: string[] = [
  '####################',
  '#@.................#',
  '#......B...........#',
  '#..................#',
  '#..................#',
  '#.................T#',
  '####################',
]

const ROOM1_LEVEL3_LAYOUT: string[] = [
  '########################################',
  '#@........................#^...........#',
  '#####.....................#.......C....#',
  '#&...######...............######.......#',
  '#....#!..B#.......C.......#O..B#.......#',
  '#....#...2#...............#...3#....####',
  '#...8######...............######....D.7#',
  '############D###########################',
  '#..............########................#',
  '#..............#-....B#................#',
  '#....C.........#......#.........C......#',
  '#..............#.....4#................#',
  '#..............########................#',
  '############D###########D############D##',
  '#*...######...............######.......#',
  '#....#$..B#...............#%..B#.......#',
  '#....#...5#.......C.......#...6#.......#',
  '#..C.######...............########.....#',
  '#....D...9#...............#(....T#....1#',
  '########################################',
]

const ROOM2_LEVEL3_LAYOUT: string[] = [
  '######################',
  '#@....#B..........D..#',
  '#.....#........####..#',
  '#...K.#......##......#',
  '#.....#.....#........#',
  '#.....#2..##.........#',
  '#D########...........#',
  '#....................#',
  '#........##########..#',
  '#....C...#........#..#',
  '#........#........#..#',
  '#########.........####',
  '#1......D.........#O.#',
  '#########.........#..#',
  '#!....D.........C.##.#',
  '#B#####D###########..#',
  '##..C.....#.#....#..##',
  '#...#..#.......#....T#',
  '######################',
]

const ROOM3_LEVEL3_LAYOUT: string[] = [
  '###############',
  '#@...........C#',
  '###D###########',
  '#...#B.......T#',
  '#.K.####D######',
  '#...#.........#',
  '##D##....C....#',
  '#...#.........#',
  '#...###..####D#',
  '#.C...####....#',
  '#....D####..K.#',
  '#####.##...####',
  '#####....######',
  '###############',
]

const ROOM4_LEVEL3_LAYOUT: string[] = [
  '######################',
  '#@..#.........D......#',
  '#.K.#.C..######...C..#',
  '#...#....#.K..#......#',
  '##D##...###D#D####...#',
  '#...#...#...#....#...#',
  '#...##D##...#....#...#',
  '#.C.#...#T..#..C.#...#',
  '#...#...#####....#...#',
  '##D###...........#...#',
  '#....##..........#...#',
  '#....##############D##',
  '#....#...C...#.......#',
  '#....#.......D....C..#',
  '#....#D###############',
  '#.C..#.......C.......#',
  '#....###############D#',
  '#....D........C......#',
  '######################',
]

const ROOM5_LEVEL3_LAYOUT: string[] = [
  '#################',
  '#@.....#B#......#',
  '#......#D#....C.#',
  '#..C...#........#',
  '#......#........#',
  '#D##########D####',
  '#.....K.........#',
  '###############.#',
  '#......D......#.#',
  '#..C...###...T#.#',
  '#......#B######.#',
  '#D######D#......#',
  '#.....C..#.######',
  '#.########....K.#',
  '#...K....D......#',
  '#################',
]

const ROOM6_LEVEL3_LAYOUT: string[] = [
  '#############################################',
  '#@#.....#.....#.......#.....#.......#.......#',
  '#.#.###.#.###.#.#####.#.###.#.#####.#.#####.#',
  '#.#.#...#...#.#.#...#.#.#...#.....#.#.....#.#',
  '#.#.#.#####.#.#.#.#.#.#.#.#######.#.#####.#.#',
  '#.#.#.....#.#.#...#.#.#.#.......#.#.....#.#.#',
  '#.#.#####.#.#.#####.#.#.#######.#.#####.#.#.#',
  '#.#.....#.#.#.....#.#.#.#.....#.#.#.....#.#.#',
  '#.#####.#.#.#####.#.#.#.#.###.#.#.#.#####.#.#',
  '#.....#.#.#.....#.#.#.#.#.#...#.#.#.....#.#.#',
  '#####.#.#.#####.#.#.#.#.#.#.###.#.#####.#.#.#',
  '#...#.#.#.#...#.#.#.#.#.#.#.#...#.....#.#.#.#',
  '#.#.#.#.#.#.#.#.#.#.#.#.#.#.#.#######.#.#.#.#',
  '#.#.#.#.#.#.#.#.#.#.#.#.#.#.#.......#.#.#.#.#',
  '#.#.#.#.#.#.#.#.#.#.#.#.#.#.#######.#.#.#.#.#',
  '#.#...#...#.#.#...#...#.#.#.......#.#.#.#.#.#',
  '#.#########.#.#########.#.#######.#.#.#.#.#.#',
  '#...........#...........#.......#.#...#...#.#',
  '#.#############################.#.#########.#',
  '#...............................#..........T#',
  '#############################################',
]

const ROOM1_LEVEL4_LAYOUT: string[] = [
  '####################',
  '#@.#.......D.......#',
  '#..#...K...#.......#',
  '#..#.......#.......#',
  '#..#D#######...C...#',
  '#..#.......#.......#',
  '#..#...C...#.......#',
  '#..#.......#.......#',
  '#..#######D#######D#',
  '#..####.........#..#',
  '#.....##...C....#..#',
  '#......##.......#..#',
  '#.......##....#D#..#',
  '#...C....##...#.#..#',
  '#.........#####.#T.#',
  '#...............#..#',
  '####################',
]

const ROOM2_LEVEL4_LAYOUT: string[] = [
  '########',
  '#@....W#',
  '#......#',
  '#......#',
  '#B....T#',
  '########',
]

const ROOM3_LEVEL4_LAYOUT: string[] = [
  '####################',
  '#@....#.......#....#',
  '#.....#..C....#....#',
  '###.###D#####.###..#',
  '#...#.....#.....#..#',
  '#.C.#.###.#####.#..#',
  '#...#...#.#...#.#..#',
  '###.###.#.###.#.#####',
  '#.....#.#.....#.....#',
  '#..###.##.####.###..#',
  '#..D.#.#...C...#.#..#',
  '#..#.#.###.###.#.#..#',
  '#..#.#.....#.....#..#',
  '#..#.#####.#######..#',
  '#..#.......#....B...#',
  '#..#########D########',
  '#........#....T.....#',
  '#####################',
]

const ROOM4_LEVEL4_LAYOUT: string[] = [
  '############',
  '#@.........#',
  '#..........#',
  '#....B.....#',
  '#.........T#',
  '############',
]

const ROOM1_LEVEL5_LAYOUT: string[] = [
  '##########################',
  '#@.....D....#..B.........#',
  '#.....##....#............####',
  '#..C..#.....#.......C....#..#',
  '#.....#..C..#............#..#',
  '#######.....#..........#.#..#',
  '#...........#..........#.D..#',
  '#D####################D#.#..#',
  '#....C......D........#.#.#..#',
  '#..........B#....C...#.###..#',
  '####################D#.#.#.C#',
  '#...C....D.T#........#.#B#..#',
  '#........####........#.#.#..#',
  '########....#...C....#.#.#..#',
  '#..........B#B.........#.#..#',
  '#D######################.#..#',
  '#........C...............D..#',
  '#############################',
]

const ROOM2_LEVEL5_LAYOUT: string[] = [
  '##########################',
  '#@........D.......#B....T#',
  '#......BBB#.....C.#B.....#',
  '#...###########...#B.....#',
  '#.C.#....C....D...####D###',
  '######D############......#',
  '#....C............#..C...#',
  '#C................#......#',
  '#C...C.....C......####D###',
  '#.................#.....C#',
  '#....C.........C..#......#',
  '#..C....CC........#####D##',
  '#............C....#.C....#',
  '#..C.....C........#......#',
  '#...............C.#####D##',
  '#........C..C.....#......#',
  '#C................#......#',
  '#..C.C.C..C.......#...C..#',
  '#............C..C.D......#',
  '##########################',
]

const ROOM3_LEVEL5_LAYOUT: string[] = [
  '##############################',
  '#@.....R....G....R....G......#',
  '#.####...##########...####...#',
  '#....#...#........#...#......#',
  '#.G..#...#..MMMM..#...#..G...#',
  '#....#...#..M..M..#...#......#',
  '######...#..M..M..#...######.#',
  '#........#..MMMM..#.........R#',
  '#..R.....####FF####.....R....#',
  '#...........GFFG.............#',
  '#..G.....####FF####.....G....#',
  '#........#..MMMM..#..........#',
  '######...#..M..M..#...######.#',
  '#....#...#..M..M..#...#......#',
  '#.G..#...#..MMMM..#...#..G...#',
  '#....#...#........#...#......#',
  '#.####...##########...####...#',
  '#......G....R....G....R......#',
  '#............R..............E#',
  '##############################',
]

const ROOM6_LAYOUT: string[] = [
  '###########################',
  '#@....#.....#.....D.......#',
  '#####.#.###.#.###.#.#####.#',
  '#...#.#.#...#...#.#.#...#.#',
  '#.#.#.#.#.#####.#.#.#.#.#.#',
  '#.#...#.#.....#.#.#...#.#.#',
  '#.#####.#####.#.#.#####.#.#',
  '#.....#.....#.#.#.....#.#.#',
  '#####.#####.#.#.#####.#.#.#',
  '#...#.....#.#.#.#...#.#.#.#',
  '#.#.#####.#.#.#.#.#.#.#.###',
  '#.#.....#.#.#.#.#.#.#.#.#.#',
  '#.#####.#.#.#.#.#.#.#.#.#.#',
  '#.....#.#.#.#.#.#.#.#.#.#.#',
  '#####.#.#.#.#.#.#.#.#.#.#.#',
  '#...#.#.#.#.#.#.#.#.#.#.#.#',
  '#.#.#.#.#.#.#.#.#.#.#.#.#.#',
  '#.#...#...#....T..#...#.#.#',
  '#.###################.#.#.#',
  '#.....................#..T#',
  '###########################',
]
const ROOM3_LAYOUT: string[] = [
  '##############',
  '#........D...#',
  '#........###.#',
  '#..........#.#####',
  '#.......C..#.#...#',
  '############.#.#K#',
  '#T....D........###',
  '################',
]
const ROOM_SOURCE: Record<number, RoomTemplate> = {
  0: {
    source: ROOM1_LAYOUT,
    teleporterPositions: {
      T5: { x: 2, y: 13 },
      T6: ROOM1_ROOM6_TELEPORTER,
    },
    teleporterDestinations: {
      T5: {
        targetRoom: ROOM2_ID,
        targetEntrance: ROOM1_LEVEL_1_START,
        direction: 'down',
      },
      T6: {
        targetRoom: ROOM6_ID,
        targetEntrance: ROOM6_START,
        direction: 'right',
      },
    },
    start: ROOM1_LEVEL_1_START,
  },
  [ROOM2_ID]: {
    source: ROOM2_LAYOUT,
    teleporterPositions: {
      T2: { x: 11, y: 9 },
      T1: ROOM1_ALWAYS_READY_TELEPORTER,
    },
    teleporterDestinations: {
      T1: {
        targetRoom: ROOM2_ID,
        targetEntrance: ROOM2_TOP_RIGHT_TELEPORTER_TARGET,
        direction: 'right',
      },
      T2: {
        targetRoom: ROOM1_ID,
        targetEntrance: ROOM2_MIDDLE_TELEPORTER_TARGET,
        direction: 'down',
      },
    },
    start: ROOM1_LEVEL_1_START,
  },
  [ROOM1_LEVEL2_ID]: {
    source: ROOM1_LEVEL2_LAYOUT,
    teleporterPositions: {
      T6: ROOM1_LEVEL2_INACTIVE_TELEPORTER,
    },
    teleporterDestinations: {
      T6: {
        targetRoom: TRAINING_DOJO_ID,
        targetEntrance: ROOM1_LEVEL_1_START,
        direction: 'right',
      },
    },
    start: ROOM1_LEVEL_1_START,
  },
  [TRAINING_DOJO_ID]: {
    source: TRAINING_DOJO_LAYOUT,
    teleporterPositions: {
      T6: TRAINING_DOJO_RETURN_TELEPORTER,
    },
    teleporterDestinations: {
      T6: {
        targetRoom: DOJO_CHALLENGE_ID,
        targetEntrance: ROOM1_LEVEL_1_START,
        direction: 'right',
      },
    },
    start: ROOM1_LEVEL_1_START,
  },
  [DOJO_CHALLENGE_ID]: {
    source: DOJO_CHALLENGE_LAYOUT,
    teleporterPositions: {
      T6: DOJO_CHALLENGE_TELEPORTER,
    },
    teleporterDestinations: {
      T6: {
        targetRoom: DOJO_HARD_CHALLENGE_ID,
        targetEntrance: ROOM1_LEVEL_1_START,
        direction: 'right',
      },
    },
    start: ROOM1_LEVEL_1_START,
  },
  [DOJO_HARD_CHALLENGE_ID]: {
    source: DOJO_HARD_CHALLENGE_LAYOUT,
    teleporterPositions: {
      T6: DOJO_HARD_CHALLENGE_TELEPORTER,
    },
    teleporterDestinations: {
      T6: {
        targetRoom: DOJO_FAST_CHALLENGE_ID,
        targetEntrance: ROOM1_LEVEL_1_START,
        direction: 'right',
      },
    },
    start: ROOM1_LEVEL_1_START,
  },
  [DOJO_FAST_CHALLENGE_ID]: {
    source: DOJO_FAST_CHALLENGE_LAYOUT,
    teleporterPositions: {
      T6: DOJO_FAST_CHALLENGE_TELEPORTER,
    },
    teleporterDestinations: {
      T6: {
        targetRoom: DOJO_REWARD_ID,
        targetEntrance: ROOM1_LEVEL_1_START,
        direction: 'right',
      },
    },
    start: ROOM1_LEVEL_1_START,
  },
  [DOJO_REWARD_ID]: {
    source: DOJO_REWARD_LAYOUT,
    teleporterPositions: {
      T6: DOJO_REWARD_RETURN_TELEPORTER,
    },
    teleporterDestinations: {
      T6: {
        targetRoom: DOJO_GAUNTLET_ID,
        targetEntrance: ROOM1_LEVEL_1_START,
        direction: 'right',
      },
    },
    start: ROOM1_LEVEL_1_START,
  },
  [DOJO_GAUNTLET_ID]: {
    source: DOJO_GAUNTLET_LAYOUT,
    teleporterPositions: {
      T6: DOJO_GAUNTLET_TELEPORTER,
    },
    teleporterDestinations: {
      T6: {
        targetRoom: DOJO_FINAL_REWARD_ID,
        targetEntrance: ROOM1_LEVEL_1_START,
        direction: 'right',
      },
    },
    start: ROOM1_LEVEL_1_START,
  },
  [DOJO_FINAL_REWARD_ID]: {
    source: DOJO_FINAL_REWARD_LAYOUT,
    teleporterPositions: {
      T6: DOJO_FINAL_REWARD_TELEPORTER,
    },
    teleporterDestinations: {
      T6: {
        targetRoom: TRAINING_DOJO_ID,
        targetEntrance: TRAINING_DOJO_RETURN_TELEPORTER,
        direction: 'left',
      },
    },
    start: ROOM1_LEVEL_1_START,
  },
  [ROOM1_LEVEL3_ID]: {
    source: ROOM1_LEVEL3_LAYOUT,
    teleporterPositions: {},
    teleporterDestinations: {},
    start: ROOM1_LEVEL_1_START,
  },
  [ROOM2_LEVEL3_ID]: {
    source: ROOM2_LEVEL3_LAYOUT,
    teleporterPositions: {
      T6: ROOM2_LEVEL3_EXIT_TELEPORTER,
    },
    teleporterDestinations: {
      T6: {
        targetRoom: ROOM3_LEVEL4_ID,
        targetEntrance: ROOM1_LEVEL_1_START,
        direction: 'right',
      },
    },
    start: ROOM1_LEVEL_1_START,
  },
  [ROOM3_LEVEL3_ID]: {
    source: ROOM3_LEVEL3_LAYOUT,
    teleporterPositions: {},
    teleporterDestinations: {},
    start: ROOM1_LEVEL_1_START,
  },
  [ROOM4_LEVEL3_ID]: {
    source: ROOM4_LEVEL3_LAYOUT,
    teleporterPositions: {
      T6: ROOM4_LEVEL3_EXIT_TELEPORTER,
    },
    teleporterDestinations: {
      T6: {
        targetRoom: ROOM5_LEVEL3_ID,
        targetEntrance: ROOM1_LEVEL_1_START,
        direction: 'right',
      },
    },
    start: ROOM1_LEVEL_1_START,
  },
  [ROOM5_LEVEL3_ID]: {
    source: ROOM5_LEVEL3_LAYOUT,
    teleporterPositions: {
      T6: ROOM5_LEVEL3_EXIT_TELEPORTER,
    },
    teleporterDestinations: {
      T6: {
        targetRoom: ROOM6_LEVEL3_ID,
        targetEntrance: ROOM1_LEVEL_1_START,
        direction: 'right',
      },
    },
    start: ROOM1_LEVEL_1_START,
  },
  [ROOM6_LEVEL3_ID]: {
    source: ROOM6_LEVEL3_LAYOUT,
    teleporterPositions: {
      T6: ROOM6_LEVEL3_LEVEL_SELECT_TELEPORTER,
    },
    teleporterDestinations: {},
    start: ROOM1_LEVEL_1_START,
  },
  [ROOM1_LEVEL4_ID]: {
    source: ROOM1_LEVEL4_LAYOUT,
    teleporterPositions: {},
    teleporterDestinations: {},
    start: ROOM1_LEVEL_1_START,
  },
  [ROOM2_LEVEL4_ID]: {
    source: ROOM2_LEVEL4_LAYOUT,
    teleporterPositions: {},
    teleporterDestinations: {},
    start: ROOM1_LEVEL_1_START,
  },
  [ROOM3_LEVEL4_ID]: {
    source: ROOM3_LEVEL4_LAYOUT,
    teleporterPositions: {},
    teleporterDestinations: {},
    start: ROOM1_LEVEL_1_START,
  },
  [ROOM4_LEVEL4_ID]: {
    source: ROOM4_LEVEL4_LAYOUT,
    teleporterPositions: {},
    teleporterDestinations: {},
    start: ROOM1_LEVEL_1_START,
  },
  [ROOM1_LEVEL5_ID]: {
    source: ROOM1_LEVEL5_LAYOUT,
    teleporterPositions: {},
    teleporterDestinations: {},
    start: ROOM1_LEVEL_1_START,
  },
  [ROOM2_LEVEL5_ID]: {
    source: ROOM2_LEVEL5_LAYOUT,
    teleporterPositions: {},
    teleporterDestinations: {},
    start: ROOM1_LEVEL_1_START,
  },
  [ROOM3_LEVEL5_ID]: {
    source: ROOM3_LEVEL5_LAYOUT,
    teleporterPositions: {},
    teleporterDestinations: {},
    start: ROOM1_LEVEL_1_START,
  },
  [ROOM3_ID]: {
    source: ROOM3_LAYOUT,
    teleporterPositions: {
      T4: { x: 1, y: 6 },
    },
    teleporterDestinations: {
      T4: {
        targetRoom: ROOM4_ID,
        targetEntrance: { x: 1, y: 1 },
        direction: 'left',
      },
    },
    start: { x: 1, y: 1 },
  },
  [ROOM4_ID]: {
    source: ROOM4_LAYOUT,
    teleporterPositions: {
      T4: ROOM4_T4_TELEPORTER,
      T3: ROOM4_T3_RETURN_TELEPORTER,
    },
    teleporterDestinations: {
      T4: {
        targetRoom: ROOM5_ID,
        targetEntrance: ROOM4_T4_ROOM5_TARGET,
        direction: 'up',
      },
      T3: {
        targetRoom: 0,
        targetEntrance: ROOM4_T3_RETURN_TARGET_IN_ROOM1,
        direction: 'right',
      },
    },
    start: ROOM4_START,
  },
  [ROOM5_ID]: {
    source: ROOM5_LAYOUT,
    teleporterPositions: {
      T4: ROOM5_T4_RETURN_TELEPORTER,
    },
    teleporterDestinations: {
      T4: {
        targetRoom: ROOM4_ID,
        targetEntrance: ROOM4_T4_TELEPORTER,
        direction: 'down',
      },
    },
    start: ROOM5_START,
  },
  [ROOM6_ID]: {
    source: ROOM6_LAYOUT,
    teleporterPositions: {
      T5: ROOM6_T5_TELEPORTER,
      T6: ROOM6_T6_TELEPORTER,
    },
    teleporterDestinations: {
      T5: {
        targetRoom: ROOM8_ID,
        targetEntrance: ROOM8_START,
        direction: 'left',
      },
      T6: {
        targetRoom: ROOM7_ID,
        targetEntrance: ROOM7_START,
        direction: 'right',
      },
    },
    start: ROOM6_START,
  },
  [ROOM7_ID]: {
    source: ROOM7_LAYOUT,
    teleporterPositions: {
      T6: ROOM7_T6_TELEPORTER,
    },
    teleporterDestinations: {
      T6: {
        targetRoom: ROOM6_ID,
        targetEntrance: ROOM6_T6_TELEPORTER,
        direction: 'left',
      },
    },
    start: ROOM7_START,
  },
  [ROOM8_ID]: {
    source: ROOM8_LAYOUT,
    teleporterPositions: {
      T1: ROOM8_T1_TELEPORTER,
    },
    teleporterDestinations: {
      T1: {
        targetRoom: ROOM6_ID,
        targetEntrance: ROOM8_T1_TELEPORTER,
        direction: 'right',
      },
    },
    start: ROOM8_START,
  },
  [ROOM9_ID]: {
    source: ROOM9_LAYOUT,
    teleporterPositions: {
      T2: ROOM9_RETURN_TELEPORTER,
    },
    teleporterDestinations: {
      T2: {
        targetRoom: 0,
        targetEntrance: ROOM1_ALWAYS_READY_TELEPORTER,
        direction: 'left',
      },
    },
    start: ROOM9_START,
  },
}

const GENERATED_LEFT_ROOM_SPAWN: Position = { x: 1, y: 1 }
const GENERATED_LEFT_ROOM_RETURN_TELEPORTER: Position = { x: 1, y: 1 }
const GENERATED_LEFT_ROOM_RETURN_TARGET: Position = { x: 1, y: 1 }

const generatedRoomTemplates = new Map<number, RoomTemplate>()
const normalizedRoomCache = new Map<number, DungeonMap>()

const GENERATED_LEFT_ROOM_LAYOUT: string[] = [
  '#######################',
  '#T....#....#..........#',
  '#.....................#',
  '#..#...............#..#',
  '#....#............#...#',
  '#.....................#',
  '#.........C.........#.#',
  '#..#..................#',
  '#....#................#',
  '#.....................#',
  '#.#.......#...#......##',
  '#.......#.............#',
  '#######################',
]

function normalizeDungeonRow(row: string, rowWidth = ROOM_MAX_COLUMNS) {
  return row.padEnd(rowWidth, '#').slice(0, rowWidth)
}

function normalizeRoomSource(source: string[]): DungeonMap {
  const roomColumns = source.reduce((maxWidth, row) => Math.max(maxWidth, row.length), 0) || ROOM_MAX_COLUMNS
  const roomRows = Math.max(source.length, 1)
  return Array.from({ length: roomRows }, (_, rowIndex) =>
    normalizeDungeonRow(source[rowIndex] ?? '#'.repeat(roomColumns), roomColumns).split('') as RawTile[],
  )
}

function locateTileInRows(rows: string[], symbol: RawTile): Position | null {
  for (let y = 0; y < rows.length; y += 1) {
    const x = rows[y].indexOf(symbol)
    if (x >= 0) {
      return { x, y }
    }
  }
  return null
}

function getTemplateDimensions(source: string[]) {
  return {
    columns: source.reduce((maxWidth, row) => Math.max(maxWidth, row.length), 0) || ROOM_MAX_COLUMNS,
    rows: Math.max(source.length, 1),
  }
}

function clampToTemplateBounds(position: Position, source: string[]) {
  const bounds = getTemplateDimensions(source)
  return {
    x: Math.min(Math.max(position.x, 0), bounds.columns - 1),
    y: Math.min(Math.max(position.y, 0), bounds.rows - 1),
  }
}

function createGeneratedLeftRoomTemplate(sourceRoomId: RoomId): RoomTemplate {
  const sourceTemplate = ROOM_SOURCE[sourceRoomId] ?? generatedRoomTemplates.get(sourceRoomId) ?? ROOM_SOURCE[0]
  const sourceReturnEntrance =
    sourceRoomId === 0
      ? GENERATED_LEFT_ROOM_RETURN_TARGET
      : sourceTemplate.teleporterPositions.T1 ?? sourceTemplate.start
  const sourceRows: RawTile[][] = GENERATED_LEFT_ROOM_LAYOUT.map((row) => row.split('')) as RawTile[][]

  const returnTeleporter = { ...GENERATED_LEFT_ROOM_RETURN_TELEPORTER }

  sourceRows[returnTeleporter.y][returnTeleporter.x] = 'T'
  const room2UpDestination =
    sourceRoomId === 0
      ? {
          targetRoom: 0,
          targetEntrance: ROOM2_TO_ROOM1_TELEPORT_TARGET,
        }
      : {
          targetRoom: sourceRoomId,
          targetEntrance: sourceReturnEntrance,
        }

  const source = sourceRows.map((row) => row.join(''))

  return {
    source,
    teleporterPositions: {
      T2: returnTeleporter,
    },
    teleporterDestinations: {
      T2: room2UpDestination,
    },
    start: { ...GENERATED_LEFT_ROOM_SPAWN },
  }
}

function getStaticTemplate(roomId: RoomId) {
  return ROOM_SOURCE[roomId]
}

function normalizeAndCache(roomId: RoomId, template: RoomTemplate) {
  const normalized = normalizeRoomSource(template.source)
  normalizedRoomCache.set(roomId, normalized)
}

export function getRoomTemplate(roomId: RoomId): RoomTemplate {
  const staticTemplate = getStaticTemplate(roomId)
  if (staticTemplate) {
    return staticTemplate
  }

  const generatedTemplate = generatedRoomTemplates.get(roomId)
  if (generatedTemplate) {
    return generatedTemplate
  }

  const sourceRoomId = roomId + 1
  const nextTemplate = createGeneratedLeftRoomTemplate(sourceRoomId)
  generatedRoomTemplates.set(roomId, nextTemplate)
  normalizeAndCache(roomId, nextTemplate)
  return nextTemplate
}

export const dungeonMap = normalizeRoomSource(ROOM_SOURCE[0].source)

normalizeAndCache(0, ROOM_SOURCE[0])

function getCachedRoom(roomId: RoomId) {
  const fromCache = normalizedRoomCache.get(roomId)
  if (fromCache) {
    return fromCache
  }
  const template = getRoomTemplate(roomId)
  const normalized = normalizeRoomSource(template.source)
  normalizedRoomCache.set(roomId, normalized)
  return normalized
}

export function getInitialRoomMap(roomId: RoomId = 0): DungeonMap {
  getRoomTemplate(roomId)
  const normalized = getCachedRoom(roomId)
  return normalized.map((row) => [...row])
}

const roomStartPositions = Object.fromEntries(
  Object.entries(ROOM_SOURCE).map(([id, template]) => [id, template.start]),
) as Record<string, Position>
const roomDoorPositions = Object.fromEntries(
  Object.entries(ROOM_SOURCE).map(([id, template]) => [id, locateTileInRows(template.source, 'D') ?? { x: 1, y: 1 }]),
) as Record<string, Position>
export const roomStartPosition = roomStartPositions['0'] ?? { x: 1, y: 1 }
export const roomDoorPosition = roomDoorPositions['0'] ?? { x: 1, y: 1 }

export function getDungeonMap() {
  return dungeonMap
}

export function getRoomStartPosition(roomId: RoomId = 0) {
  const template = getRoomTemplate(roomId)
  return clampToTemplateBounds(template.start, template.source)
}

export function getDoorPosition(roomId: RoomId = 0) {
  const template = getRoomTemplate(roomId)
  const doorFromSource = locateTileInRows(template.source, 'D')
  return clampToTemplateBounds(doorFromSource ?? template.start, template.source)
}

function isSamePosition(left: Position, right: Position) {
  return left.x === right.x && left.y === right.y
}

export function getTeleporterDestination(roomId: RoomId, tilePosition: Position) {
  const roomTemplate = getRoomTemplate(roomId)
  const matchedTeleporter =
    isSamePosition(roomTemplate.teleporterPositions.T1 || { x: -1, y: -1 }, tilePosition)
      ? 'T1'
      : isSamePosition(roomTemplate.teleporterPositions.T2 || { x: -1, y: -1 }, tilePosition)
      ? 'T2'
      : isSamePosition(roomTemplate.teleporterPositions.T3 || { x: -1, y: -1 }, tilePosition)
        ? 'T3'
      : isSamePosition(roomTemplate.teleporterPositions.T5 || { x: -1, y: -1 }, tilePosition)
        ? 'T5'
      : isSamePosition(roomTemplate.teleporterPositions.T6 || { x: -1, y: -1 }, tilePosition)
        ? 'T6'
      : isSamePosition(roomTemplate.teleporterPositions.T4 || { x: -1, y: -1 }, tilePosition)
        ? 'T4'
      : null

  if (!matchedTeleporter) {
    return null
  }

  if (matchedTeleporter === 'T1' && !roomTemplate.teleporterDestinations.T1) {
    const leftRoom = roomId - 1
    const leftTemplate = getRoomTemplate(leftRoom)
    return {
      targetRoom: leftRoom,
      targetEntrance: clampToTemplateBounds(leftTemplate.start, leftTemplate.source),
      direction: 'left',
    }
  }

  const destination = roomTemplate.teleporterDestinations[matchedTeleporter]
  if (!destination) {
    return null
  }
  if (matchedTeleporter === 'T2') {
    console.log('[S1 debug] teleporter-destination-resolved', {
      currentRoomId: roomId,
      teleporterName: matchedTeleporter,
      destinationRoom: destination.targetRoom,
      destinationCoordinates: destination.targetEntrance,
    })
  }

  const targetTemplate = getRoomTemplate(destination.targetRoom)
  return {
    ...destination,
    targetEntrance: clampToTemplateBounds(destination.targetEntrance, targetTemplate.source),
  }
}

export function getTileAt(mapState: DungeonMap, x: number, y: number): RawTile {
  return mapState[y]?.[x] ?? '#'
}

export function isWall(mapState: DungeonMap, x: number, y: number) {
  return getTileAt(mapState, x, y) === '#'
}

export function cloneRoomMap(mapState: DungeonMap) {
  return mapState.map((row) => [...row])
}

export function buildMapCells(
  player: Position,
  roomState: DungeonMap,
  _doorUnlocked: boolean,
): TileType[][] {
  return buildMapCellsWithVisibility(player, roomState, _doorUnlocked)
}

export function buildMapCellsWithVisibility(
  player: Position,
  roomState: DungeonMap,
  _doorUnlocked: boolean,
): TileType[][] {
  return roomState.map((row, y) =>
    row.map((cell, x) => {
      if (player.x === x && player.y === y) return 'player'
      if (cell === '.') return 'floor'
      if (cell === '@') return 'floor'
      if (cell === '#') return 'wall'
      if (cell === 'Q') return 'floor'
      if (cell === 'S') return 'special-block'
      if (cell === 'T') return 'teleporter-red'
      if (/^[1-9]$/.test(cell)) return 'teleporter-red'
      if (cell === 'K') return 'key'
      if (cell === 'C') return 'cat'
      if (cell === 'A') return 'trainer'
      if (cell === 'W') return 'shop'
      if (cell === 'B') return 'chest'
      if (cell === 'F') return 'final-altar'
      if (cell === 'G') return 'final-glow'
      if (cell === 'R') return 'final-rune'
      if (cell === 'M') return 'final-banner'
      if (cell === 'E') return 'final-gate'
      if (cell === 'D') return 'door-locked'
      if (cell === 'O') return 'door-open'
      return 'floor'
    }),
  )
}

export function drawMap(
  player: Position,
  roomState: DungeonMap,
  _doorUnlocked: boolean,
) {
  return buildMapCellsWithVisibility(player, roomState, _doorUnlocked)
    .map((row) =>
      row
        .map((tile) => {
          if (tile === 'player') return 'P'
          if (tile === 'wall') return '#'
          if (tile === 'floor') return '.'
          if (tile === 'special-block') return 'S'
          if (tile === 'teleporter-red' || tile === 'teleporter-green') return 'T'
          if (tile === 'cat') return 'C'
          if (tile === 'trainer') return 'A'
          if (tile === 'shop') return 'W'
          if (tile === 'chest') return 'B'
          if (tile === 'final-altar') return 'F'
          if (tile === 'final-glow') return 'G'
          if (tile === 'final-rune') return 'R'
          if (tile === 'final-banner') return 'M'
          if (tile === 'final-gate') return 'E'
          if (tile === 'door-locked') return 'D'
          if (tile === 'door-open') return 'O'
          return '.'
        })
        .join(''),
    )
    .join('\n')
}
