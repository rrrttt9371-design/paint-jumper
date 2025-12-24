export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;

export const PHYSICS = {
  GRAVITY: 0.6,
  FRICTION: 0.8,
  MOVE_SPEED: 1.0, // Acceleration
  MAX_SPEED: 6,
  JUMP_FORCE: -12,
};

export const PLAYER_SIZE = 20;

export const COLORS = {
  BACKGROUND: '#050505',
  PLAYER: '#FFFFFF',
  TEXT: '#FFFFFF',
  PLATFORM_DEBUG: '#333333', // Only visible in debug mode
  PAINT_PALETTE: [
    '#FF0055', // Neon Pink
    '#00FF99', // Neon Green
    '#00CCFF', // Neon Blue
    '#FFFF00', // Neon Yellow
    '#FF6600', // Neon Orange
    '#9D00FF', // Neon Purple
  ]
};

export enum GameState {
  MENU,
  PLAYING,
  DIED,
  LEVEL_COMPLETE,
}