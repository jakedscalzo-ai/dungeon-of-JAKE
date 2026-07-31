export const titleScreenContent = {
  heading: 'Dungeon of Jake: The Cat Codex',
  subtitle:
    'A stone prison remembers your habits. Learn to move with intention before the cat guardians notice.',
  introPrompt: 'Press any key to awaken the terminal.',
}

export const introStoryText = [
  'Prison Block 0',
  '',
  'You awaken in a stone cell.',
  '',
  'The guards are gone.',
  '',
  'A giant cat blocks the only exit.',
  '',
  'Rumors speak of ancient powers:',
  'Vim.',
  'tmux.',
  'bash.',
  'sudo.',
].map((line) => line)

export const introContinuePrompt = 'Press any key to continue.'

export const gameIntroMessage =
  'You awaken in Prison Block 0. The stone walls hum with old command echoes. A giant cat still guards the exit; the runes ask for'
  + ' Vim.'

export const objectiveText = {
  current: 'Deal with the cat guardian, find the key, unlock the door.',
  future: ['Unlock the door.', 'Learn Vim.', 'Escape the prison.'],
}

export const futureProgressionMessages = [
  {
    key: 'mouse-defeated',
    message: 'Cat guardian calmed.',
  },
  {
    key: 'door-unlocked',
    message: 'Door unlocked.',
  },
  {
    key: 'first-escape',
    message: 'First escape.',
  },
  {
    key: 'discover-tmux',
    message: 'Discovering tmux.',
  },
  {
    key: 'discover-bash',
    message: 'Discovering bash.',
  },
  {
    key: 'discover-ssh',
    message: 'Discovering ssh.',
  },
]
