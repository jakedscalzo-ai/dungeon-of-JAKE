import type { CommandContext, CommandResult } from './types'

type CommandHandler = (context: CommandContext) => CommandResult

const commandHandlers: Record<string, CommandHandler> = {
  w: () => ({
    message: 'Game saved.',
  }),

  q: (context) => {
    if (context.isFinalRoom) {
      if (context.isNextToFinalGate) {
        return {
          message: 'You type :q beside the open gate. The prison releases you.',
          escaped: true,
        }
      }

      return { message: 'The final gate is open. Stand next to it, then use :q.' }
    }

    if (context.doorUnlocked) {
      return {
        message:
          'You slip past the unlocked door and leave the first cell behind.',
        escaped: true,
      }
    }

    return { message: 'The door remains locked. Use u at the door tile.' }
  },

  restart: () => ({
    message: 'The game restarts from the beginning.',
    shouldRestart: true,
  }),

  'e intro': () => ({
    message: 'Opened intro.',
    showIntro: true,
  }),

  'telnet level2': () => ({
    message: 'You tried telnet. It was insecure. You died.',
    isTrap: true,
  }),

  'skip level': () => ({
    message: 'Choose a level to skip to.',
    effects: [
      {
        type: 'unlockLevels',
        levels: [2, 3, 4, 5],
      },
      {
        type: 'openLevelSelect',
        selectedLevel: 5,
      },
    ],
  }),

  'skip room': () => ({
    message: 'Choose a room to skip to.',
    effects: [
      {
        type: 'openRoomSelect',
      },
    ],
  }),
}

export function runCommand(rawCommand: string, context: CommandContext): CommandResult {
  const command = rawCommand.trim().toLowerCase()
  const handler = commandHandlers[command]
  if (handler) {
    return handler(context)
  }

  if (command.length === 0) {
    return { message: 'No command entered.' }
  }

  return {
    message: `Unknown command: ${rawCommand}. Try :w, :q, :e intro, :telnet level2, :skip level, :skip room, or :restart.`,
  }
}
