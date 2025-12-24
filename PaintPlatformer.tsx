import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  CANVAS_WIDTH, 
  CANVAS_HEIGHT, 
  PHYSICS, 
  PLAYER_SIZE, 
  COLORS, 
  GameState 
} from './constants';
import { Platform, Player, Rect, Vector2, Particle } from './types';
import { RefreshCw, Play, ArrowRight, Skull } from 'lucide-react';

// --- Level Design ---
const INITIAL_SPAWN = { x: 50, y: 300 };

const LEVELS = [
  // Level 1: Basics - Introduction
  [
    { x: 0, y: 350, w: 200, h: 20, type: 'normal', id: 'l1_start' },
    { x: 250, y: 300, w: 100, h: 20, type: 'normal', id: 'l1_1' },
    { x: 400, y: 250, w: 100, h: 20, type: 'normal', id: 'l1_2' },
    { x: 550, y: 200, w: 100, h: 20, type: 'normal', id: 'l1_3' },
    { x: 700, y: 150, w: 80, h: 20, type: 'goal', id: 'l1_goal' },
    { x: 0, y: 580, w: 800, h: 20, type: 'hazard', id: 'l1_hazard' },
  ],
  // Level 2: The Gaps - Simple platforming
  [
    { x: 0, y: 350, w: 150, h: 20, type: 'normal', id: 'l2_start' },
    { x: 200, y: 350, w: 80, h: 20, type: 'normal', id: 'l2_1' },
    { x: 350, y: 350, w: 80, h: 20, type: 'normal', id: 'l2_2' },
    { x: 500, y: 350, w: 80, h: 20, type: 'normal', id: 'l2_3' },
    { x: 650, y: 350, w: 50, h: 20, type: 'goal', id: 'l2_goal' },
    { x: 0, y: 580, w: 800, h: 20, type: 'hazard', id: 'l2_hazard' },
  ],
  // Level 3: Stairway - Verticality
  [
    { x: 0, y: 500, w: 150, h: 20, type: 'normal', id: 'l3_start' },
    { x: 200, y: 450, w: 100, h: 20, type: 'normal', id: 'l3_1' },
    { x: 350, y: 380, w: 100, h: 20, type: 'normal', id: 'l3_2' },
    { x: 200, y: 300, w: 100, h: 20, type: 'normal', id: 'l3_3' }, // Back left
    { x: 350, y: 220, w: 100, h: 20, type: 'normal', id: 'l3_4' },
    { x: 500, y: 150, w: 200, h: 20, type: 'goal', id: 'l3_goal' },
    { x: 0, y: 580, w: 800, h: 20, type: 'hazard', id: 'l3_hazard' },
  ],
  // Level 4: The Drop - Controlled falling
  [
    { x: 0, y: 300, w: 100, h: 20, type: 'normal', id: 'l4_start' },
    { x: 150, y: 450, w: 150, h: 20, type: 'normal', id: 'l4_low' }, // The drop
    { x: 350, y: 400, w: 50, h: 20, type: 'normal', id: 'l4_step1' },
    { x: 450, y: 350, w: 50, h: 20, type: 'normal', id: 'l4_step2' },
    { x: 550, y: 300, w: 50, h: 20, type: 'normal', id: 'l4_step3' },
    { x: 700, y: 250, w: 50, h: 20, type: 'goal', id: 'l4_goal' },
    { x: 0, y: 580, w: 800, h: 20, type: 'hazard', id: 'l4_hazard' },
  ],
  // Level 5: Precision - Tiny platforms
  [
    { x: 0, y: 300, w: 100, h: 20, type: 'normal', id: 'l5_start' },
    { x: 150, y: 300, w: 30, h: 20, type: 'normal', id: 'l5_tiny1' },
    { x: 250, y: 300, w: 30, h: 20, type: 'normal', id: 'l5_tiny2' },
    { x: 350, y: 250, w: 30, h: 20, type: 'normal', id: 'l5_tiny3' },
    { x: 450, y: 200, w: 30, h: 20, type: 'normal', id: 'l5_tiny4' },
    { x: 550, y: 250, w: 30, h: 20, type: 'normal', id: 'l5_tiny5' },
    { x: 650, y: 300, w: 100, h: 20, type: 'goal', id: 'l5_goal' },
    { x: 0, y: 580, w: 800, h: 20, type: 'hazard', id: 'l5_hazard' },
  ],
  // Level 6: The Wall - Up and Over
  [
    { x: 0, y: 500, w: 100, h: 20, type: 'normal', id: 'l6_start' },
    { x: 120, y: 400, w: 50, h: 20, type: 'normal', id: 'l6_up1' },
    { x: 200, y: 300, w: 50, h: 20, type: 'normal', id: 'l6_up2' },
    { x: 280, y: 200, w: 50, h: 20, type: 'normal', id: 'l6_up3' },
    { x: 350, y: 150, w: 100, h: 20, type: 'normal', id: 'l6_top' }, // Peak
    // Big wall blocking the middle
    { x: 350, y: 200, w: 20, h: 400, type: 'normal', id: 'l6_wall' }, 
    { x: 500, y: 300, w: 100, h: 20, type: 'normal', id: 'l6_down1' },
    { x: 650, y: 450, w: 100, h: 20, type: 'goal', id: 'l6_goal' },
    { x: 0, y: 580, w: 800, h: 20, type: 'hazard', id: 'l6_hazard' },
  ],
  // Level 7: Split Path - High road or Low road
  [
    { x: 0, y: 300, w: 100, h: 20, type: 'normal', id: 'l7_start' },
    // Low Road (Easier jumps but longer)
    { x: 150, y: 450, w: 100, h: 20, type: 'normal', id: 'l7_low1' },
    { x: 300, y: 450, w: 100, h: 20, type: 'normal', id: 'l7_low2' },
    { x: 450, y: 450, w: 100, h: 20, type: 'normal', id: 'l7_low3' },
    // High Road (Harder jumps but direct)
    { x: 200, y: 200, w: 50, h: 20, type: 'normal', id: 'l7_high1' },
    { x: 400, y: 200, w: 50, h: 20, type: 'normal', id: 'l7_high2' },
    
    { x: 600, y: 350, w: 100, h: 20, type: 'normal', id: 'l7_join' },
    { x: 750, y: 300, w: 40, h: 20, type: 'goal', id: 'l7_goal' },
    { x: 0, y: 580, w: 800, h: 20, type: 'hazard', id: 'l7_hazard' },
  ],
  // Level 8: Zig Zag - Back and Forth
  [
    { x: 0, y: 500, w: 100, h: 20, type: 'normal', id: 'l8_start' },
    { x: 200, y: 450, w: 100, h: 20, type: 'normal', id: 'l8_1' },
    { x: 500, y: 400, w: 100, h: 20, type: 'normal', id: 'l8_2' }, // Far right
    { x: 200, y: 300, w: 100, h: 20, type: 'normal', id: 'l8_3' }, // Back left
    { x: 500, y: 200, w: 100, h: 20, type: 'normal', id: 'l8_4' }, // Far right again
    { x: 100, y: 150, w: 80, h: 20, type: 'goal', id: 'l8_goal' }, // Top left
    { x: 0, y: 580, w: 800, h: 20, type: 'hazard', id: 'l8_hazard' },
  ],
  // Level 9: The Cage - Find the exit
  [
    { x: 0, y: 300, w: 100, h: 20, type: 'normal', id: 'l9_start' },
    // A box structure
    { x: 200, y: 200, w: 20, h: 300, type: 'normal', id: 'l9_wall1' },
    { x: 200, y: 500, w: 400, h: 20, type: 'normal', id: 'l9_floor' },
    { x: 600, y: 200, w: 20, h: 300, type: 'normal', id: 'l9_wall2' },
    { x: 200, y: 200, w: 400, h: 20, type: 'normal', id: 'l9_ceil' },
    
    // Platforms inside
    { x: 300, y: 400, w: 50, h: 20, type: 'normal', id: 'l9_in1' },
    { x: 450, y: 300, w: 50, h: 20, type: 'normal', id: 'l9_in2' },
    
    // Exit path (over the top)
    { x: 100, y: 200, w: 80, h: 20, type: 'normal', id: 'l9_step_up' },
    { x: 650, y: 300, w: 100, h: 20, type: 'goal', id: 'l9_goal' },
    { x: 0, y: 580, w: 800, h: 20, type: 'hazard', id: 'l9_hazard' },
  ],
  // Level 10: Final Exam - Mixed mechanics
  [
    { x: 0, y: 350, w: 100, h: 20, type: 'normal', id: 'l10_start' },
    { x: 150, y: 300, w: 30, h: 20, type: 'normal', id: 'l10_tiny1' }, // Precision
    { x: 250, y: 250, w: 30, h: 20, type: 'normal', id: 'l10_tiny2' },
    { x: 350, y: 400, w: 100, h: 20, type: 'normal', id: 'l10_drop' }, // Drop
    { x: 500, y: 450, w: 30, h: 20, type: 'normal', id: 'l10_tiny3' },
    { x: 600, y: 350, w: 30, h: 20, type: 'normal', id: 'l10_tiny4' },
    { x: 500, y: 250, w: 100, h: 20, type: 'normal', id: 'l10_plat' }, // Back up
    { x: 650, y: 200, w: 100, h: 20, type: 'normal', id: 'l10_final' },
    { x: 750, y: 150, w: 40, h: 20, type: 'goal', id: 'l10_goal' },
    { x: 0, y: 580, w: 800, h: 20, type: 'hazard', id: 'l10_hazard' },
    // Unexpected blocker
    { x: 400, y: 250, w: 20, h: 100, type: 'normal', id: 'l10_blocker' },
  ],
] as Platform[][];

// --- Helper Functions ---
const checkAABB = (r1: Rect, r2: Rect) => {
  return (
    r1.x < r2.x + r2.w &&
    r1.x + r1.w > r2.x &&
    r1.y < r2.y + r2.h &&
    r1.y + r1.h > r2.y
  );
};

const getRandomColor = () => COLORS.PAINT_PALETTE[Math.floor(Math.random() * COLORS.PAINT_PALETTE.length)];

const PaintPlatformer: React.FC = () => {
  // --- Refs for Game Loop and Canvas ---
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paintCanvasRef = useRef<HTMLCanvasElement | null>(null); // Persistent paint layer
  const geometryCanvasRef = useRef<HTMLCanvasElement | null>(null); // Invisible map mask
  
  const requestRef = useRef<number>();
  const playerRef = useRef<Player>({
    pos: { x: INITIAL_SPAWN.x, y: INITIAL_SPAWN.y },
    vel: { x: 0, y: 0 },
    isGrounded: false,
    canJump: false,
    width: PLAYER_SIZE,
    height: PLAYER_SIZE,
  });
  
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const particlesRef = useRef<Particle[]>([]); // Active particles (for animation only)
  
  // --- React State ---
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const [deathCount, setDeathCount] = useState(0);

  // --- Initialization ---
  
  // Initialize offscreen canvases
  useEffect(() => {
    // Create persistent paint canvas
    const pCanvas = document.createElement('canvas');
    pCanvas.width = CANVAS_WIDTH;
    pCanvas.height = CANVAS_HEIGHT;
    paintCanvasRef.current = pCanvas;

    // Create geometry canvas
    const gCanvas = document.createElement('canvas');
    gCanvas.width = CANVAS_WIDTH;
    gCanvas.height = CANVAS_HEIGHT;
    geometryCanvasRef.current = gCanvas;

    return () => {
      // Cleanup not strictly necessary for GC but good practice
    };
  }, []);

  const respawnPlayer = useCallback(() => {
    playerRef.current = {
      pos: { x: INITIAL_SPAWN.x, y: INITIAL_SPAWN.y },
      vel: { x: 0, y: 0 },
      isGrounded: false,
      canJump: false,
      width: PLAYER_SIZE,
      height: PLAYER_SIZE,
    };
  }, []);

  // Handle Level Setup (Geometry + Paint Clear) ONLY when level index changes
  useEffect(() => {
    // 1. Clear Paint
    const pCanvas = paintCanvasRef.current;
    if (pCanvas) {
      const pCtx = pCanvas.getContext('2d');
      pCtx?.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    // 2. Build Geometry
    const gCanvas = geometryCanvasRef.current;
    if (gCanvas) {
      const ctx = gCanvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        ctx.fillStyle = '#FFFFFF';
        // Safety check for level index
        const level = LEVELS[currentLevelIdx] || LEVELS[0];
        level.forEach(plat => {
          ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        });
      }
    }

    // 3. Reset Player
    respawnPlayer();
  }, [currentLevelIdx, respawnPlayer]);

  // --- Physics & Game Loop ---

  const handleInput = () => {
    const player = playerRef.current;
    const keys = keysPressed.current;

    // Horizontal Movement
    if (keys['ArrowLeft'] || keys['a']) {
      player.vel.x -= PHYSICS.MOVE_SPEED;
    }
    if (keys['ArrowRight'] || keys['d']) {
      player.vel.x += PHYSICS.MOVE_SPEED;
    }

    // Friction / Limiting
    player.vel.x *= PHYSICS.FRICTION;
    if (Math.abs(player.vel.x) < 0.1) player.vel.x = 0;
    if (player.vel.x > PHYSICS.MAX_SPEED) player.vel.x = PHYSICS.MAX_SPEED;
    if (player.vel.x < -PHYSICS.MAX_SPEED) player.vel.x = -PHYSICS.MAX_SPEED;

    // Jumping
    if ((keys['ArrowUp'] || keys['w'] || keys[' ']) && player.isGrounded) {
      player.vel.y = PHYSICS.JUMP_FORCE;
      player.isGrounded = false;
    }
  };

  const updatePhysics = () => {
    const player = playerRef.current;
    const platforms = LEVELS[currentLevelIdx];

    // Gravity
    player.vel.y += PHYSICS.GRAVITY;
    
    // Apply Velocity
    player.pos.x += player.vel.x;
    
    // Horizontal Collision
    const playerRectX: Rect = { x: player.pos.x, y: player.pos.y, w: player.width, h: player.height };
    for (const plat of platforms) {
      if (checkAABB(playerRectX, plat)) {
        if (plat.type === 'goal') {
            handleLevelComplete();
            return;
        }
        if (plat.type === 'hazard') {
            handleDeath();
            return;
        }

        if (player.vel.x > 0) { // Moving Right
          player.pos.x = plat.x - player.width;
        } else if (player.vel.x < 0) { // Moving Left
          player.pos.x = plat.x + plat.w;
        }
        player.vel.x = 0;
      }
    }

    player.pos.y += player.vel.y;
    player.isGrounded = false; // Assume falling until collision

    // Vertical Collision
    const playerRectY: Rect = { x: player.pos.x, y: player.pos.y, w: player.width, h: player.height };
    for (const plat of platforms) {
      if (checkAABB(playerRectY, plat)) {
        if (plat.type === 'goal') {
            handleLevelComplete();
            return;
        }
        if (plat.type === 'hazard') {
            handleDeath();
            return;
        }

        if (player.vel.y > 0) { // Falling
          player.pos.y = plat.y - player.height;
          
          // Landing Logic: Splatter when hitting the ground with sufficient velocity
          if (player.vel.y > 2.0) { 
             addPaintSplatter(player.pos.x + PLAYER_SIZE/2, player.pos.y + PLAYER_SIZE, 20, 50);
          }

          player.isGrounded = true;
          player.vel.y = 0;
        } else if (player.vel.y < 0) { // Jumping up into platform
          player.pos.y = plat.y + plat.h;
          player.vel.y = 0;
        }
      }
    }

    // Screen Bounds (Death)
    if (player.pos.y > CANVAS_HEIGHT) {
      handleDeath();
    }
  };

  // --- Paint System ---

  const addPaintSplatter = (cx: number, cy: number, count: number, spread: number) => {
    const pCanvas = paintCanvasRef.current;
    if (!pCanvas) return;
    const ctx = pCanvas.getContext('2d');
    if (!ctx) return;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * spread;
      const size = Math.random() * 8 + 2;
      
      const x = cx + Math.cos(angle) * dist;
      const y = cy + Math.sin(angle) * dist;

      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fillStyle = getRandomColor();
      ctx.fill();
    }
  };

  // Heavy splatter on death
  const explodePaint = (x: number, y: number) => {
    const pCanvas = paintCanvasRef.current;
    if (!pCanvas) return;
    const ctx = pCanvas.getContext('2d');
    if (!ctx) return;

    for (let i = 0; i < 150; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * 150;
      const size = Math.random() * 15 + 5;
      
      const px = x + Math.cos(angle) * dist;
      const py = y + Math.sin(angle) * dist;

      ctx.beginPath();
      ctx.arc(px, py, size, 0, Math.PI * 2);
      ctx.fillStyle = getRandomColor();
      ctx.fill();
    }
    
    for (let i = 0; i < 30; i++) {
      particlesRef.current.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: 1.0,
        color: getRandomColor(),
        radius: Math.random() * 5 + 2
      });
    }
  };

  const handleDeath = () => {
    if (gameState !== GameState.PLAYING) return;
    
    setGameState(GameState.DIED);
    setDeathCount(c => c + 1);
    
    explodePaint(playerRef.current.pos.x + PLAYER_SIZE/2, playerRef.current.pos.y + PLAYER_SIZE/2);
    
    setTimeout(() => {
        setGameState(GameState.PLAYING);
        respawnPlayer();
    }, 1200);
  };

  const handleLevelComplete = () => {
      setGameState(GameState.LEVEL_COMPLETE);
  };

  const nextLevel = () => {
      const nextIdx = currentLevelIdx + 1;
      if (nextIdx < LEVELS.length) {
          setCurrentLevelIdx(nextIdx);
          setGameState(GameState.PLAYING);
      } else {
          setCurrentLevelIdx(0);
          setGameState(GameState.MENU);
      }
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = COLORS.BACKGROUND;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    if (paintCanvasRef.current && geometryCanvasRef.current) {
        ctx.save();
        const buffer = document.createElement('canvas');
        buffer.width = CANVAS_WIDTH;
        buffer.height = CANVAS_HEIGHT;
        const bCtx = buffer.getContext('2d');
        
        if (bCtx) {
            bCtx.drawImage(paintCanvasRef.current, 0, 0);
            bCtx.globalCompositeOperation = 'destination-in';
            bCtx.drawImage(geometryCanvasRef.current, 0, 0);
            ctx.drawImage(buffer, 0, 0);
        }
        ctx.restore();
    }

    if (gameState === GameState.PLAYING) {
        ctx.fillStyle = COLORS.PLAYER;
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'white';
        ctx.fillRect(playerRef.current.pos.x, playerRef.current.pos.y, playerRef.current.width, playerRef.current.height);
        ctx.shadowBlur = 0;
        
        const grd = ctx.createRadialGradient(
            playerRef.current.pos.x + 10, playerRef.current.pos.y + 10, 5,
            playerRef.current.pos.x + 10, playerRef.current.pos.y + 10, 60
        );
        grd.addColorStop(0, 'rgba(255, 255, 255, 0.1)');
        grd.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grd;
        ctx.fillRect(playerRef.current.pos.x - 50, playerRef.current.pos.y - 50, 120, 120);
    }
    
    particlesRef.current.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.02;
        p.vx *= 0.95;
        p.vy *= 0.95;
        
        if (p.life > 0) {
            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI*2);
            ctx.fill();
            ctx.globalAlpha = 1.0;
        } else {
            particlesRef.current.splice(i, 1);
        }
    });

    const platforms = LEVELS[currentLevelIdx];
    const goal = platforms.find(p => p.type === 'goal');
    if (goal) {
        ctx.strokeStyle = '#00FF00';
        ctx.lineWidth = 2;
        ctx.strokeRect(goal.x, goal.y, goal.w, goal.h);
        ctx.fillStyle = 'rgba(0, 255, 0, 0.2)';
        ctx.fillRect(goal.x, goal.y, goal.w, goal.h);
        ctx.fillStyle = '#00FF00';
        ctx.font = '12px monospace';
        ctx.fillText('GOAL', goal.x + goal.w/2 - 15, goal.y - 10);
    }
  };

  const gameLoop = () => {
    if (gameState === GameState.PLAYING) {
        handleInput();
        updatePhysics();
    }
    draw();
    requestRef.current = requestAnimationFrame(gameLoop);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(gameLoop);
    return () => {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current[e.key] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  if (gameState === GameState.MENU) {
      return (
          <div className="relative w-[800px] h-[600px] bg-black border-4 border-gray-800 rounded-lg flex flex-col items-center justify-center text-white font-mono p-8 shadow-[0_0_50px_rgba(255,255,255,0.1)]">
              <h1 className="text-6xl font-bold mb-4 tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 animate-pulse">
                  BLIND JUMP
              </h1>
              <p className="text-xl mb-8 text-gray-400 max-w-md text-center">
                  The world is invisible. Dying reveals the path. 
                  <br/>
                  <span className="text-sm text-gray-600 mt-2 block">Use Arrow Keys to Move • Space to Jump</span>
              </p>
              <button 
                onClick={() => setGameState(GameState.PLAYING)}
                className="group relative px-8 py-4 bg-white text-black font-bold text-xl rounded hover:bg-gray-200 transition-all flex items-center gap-2"
              >
                <Play className="w-6 h-6" />
                START GAME
                <div className="absolute inset-0 border-2 border-white rounded scale-105 opacity-0 group-hover:scale-110 group-hover:opacity-100 transition-all"></div>
              </button>
          </div>
      );
  }

  return (
    <div className="relative">
        <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="border-4 border-gray-800 rounded-lg bg-black cursor-none"
        />
        
        <div className="absolute top-4 left-4 text-white font-mono pointer-events-none opacity-70">
            <div className="flex items-center gap-2">
                <span className="text-gray-400">LEVEL</span> {currentLevelIdx + 1}
            </div>
            <div className="flex items-center gap-2 text-red-400">
                <Skull className="w-4 h-4" /> {deathCount}
            </div>
        </div>

        {gameState === GameState.DIED && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/30 pointer-events-none">
                <h2 className="text-6xl font-black text-white tracking-widest uppercase opacity-0 animate-[ping_0.5s_ease-out_forwards]">
                    SPLAT!
                </h2>
            </div>
        )}

        {gameState === GameState.LEVEL_COMPLETE && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm">
                <h2 className="text-5xl font-bold text-green-400 mb-6">LEVEL CLEARED</h2>
                <button 
                    onClick={nextLevel}
                    className="px-6 py-3 bg-white text-black font-bold rounded flex items-center gap-2 hover:bg-green-400 hover:text-white transition-colors"
                >
                    NEXT LEVEL <ArrowRight className="w-5 h-5" />
                </button>
            </div>
        )}
        
        <div className="absolute bottom-4 right-4 text-gray-600 font-mono text-xs">
            <button 
                onClick={() => {
                    setGameState(GameState.MENU);
                    setCurrentLevelIdx(0);
                    setDeathCount(0);
                }}
                className="hover:text-white flex items-center gap-1 transition-colors"
            >
                <RefreshCw className="w-3 h-3" /> RESET GAME
            </button>
        </div>
    </div>
  );
};

export default PaintPlatformer;