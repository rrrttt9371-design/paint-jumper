export interface Vector2 {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Platform extends Rect {
  id: string;
  type: 'normal' | 'hazard' | 'goal';
}

export interface Player {
  pos: Vector2;
  vel: Vector2;
  isGrounded: boolean;
  canJump: boolean;
  width: number;
  height: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  life: number;
}
