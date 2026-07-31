export type GameMode = 'title' | 'normal' | 'command' | 'levelSelect' | 'roomSelect'

export type Position = {
  x: number
  y: number
}

export type CommandContext = {
  doorUnlocked: boolean
  isFinalRoom?: boolean
  isNextToFinalGate?: boolean
}

export type CommandEffect =
  | {
      type: 'openLevelSelect'
      selectedLevel?: number
    }
  | {
      type: 'unlockLevel'
      level: number
    }
  | {
      type: 'unlockLevels'
      levels: number[]
    }
  | {
      type: 'openRoomSelect'
    }

export type CommandResult = {
  message: string
  showIntro?: boolean
  isTrap?: boolean
  shouldRestart?: boolean
  escaped?: boolean
  effects?: CommandEffect[]
}
