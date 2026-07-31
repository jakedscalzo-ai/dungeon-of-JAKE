import type { Position } from './types'

export const playerMaxHealth = 5

export function isAdjacent(first: Position, second: Position) {
  const distanceX = Math.abs(first.x - second.x)
  const distanceY = Math.abs(first.y - second.y)

  return distanceX <= 1 && distanceY <= 1 && (distanceX + distanceY > 0)
}
