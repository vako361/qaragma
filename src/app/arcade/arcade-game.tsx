"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./arcade.module.css";

const enemies = [
  { word: "რებრენდინგი", correction: "განახლება" },
  { word: "დედლაინი", correction: "ბოლო ვადა" },
  { word: "შოპინგი", correction: "საყიდლები" },
  { word: "ათი წლის უკან", correction: "ათი წლის წინ" },
  { word: "ვშეურაცხყოფ", correction: "შეურაცხვყოფ" },
  { word: "ტეხავს", correction: "ტეხს" },
] as const;

const friendlies = ["ოთახი", "საათი", "ბალიში"] as const;
const highScoreKey = "qaragma-arcade-high-score";

type GameStatus = "playing" | "over" | "victory";
type SoundKind = "shot" | "hit" | "damage" | "wave";

interface GameEntity {
  id: number;
  kind: "enemy" | "friendly";
  word: string;
  correction?: string;
  x: number;
  y: number;
  speed: number;
  variant: number;
}

interface Bullet {
  id: number;
  x: number;
  y: number;
  previousY: number;
}

interface Burst {
  id: number;
  kind: "correct" | "damage";
  word: string;
  detail: string;
  x: number;
  y: number;
  startedAt: number;
}

interface Engine {
  playerX: number;
  left: boolean;
  right: boolean;
  firing: boolean;
  bullets: Bullet[];
  entities: GameEntity[];
  bursts: Burst[];
  score: number;
  hp: number;
  wave: number;
  combo: number;
  destroyedInWave: number;
  lastSpawnAt: number;
  lastShotAt: number;
  lastFrameAt: number;
  running: boolean;
  nextId: number;
}

interface HudState {
  hp: number;
  wave: number;
  score: number;
  combo: number;
}

function createInitialEngine(): Engine {
  return {
    playerX: 0.5,
    left: false,
    right: false,
    firing: false,
    bullets: [],
    entities: [
      { id: 1, kind: "enemy", word: enemies[0].word, correction: enemies[0].correction, x: 0.16, y: 0.25, speed: 0.026, variant: 0 },
      { id: 2, kind: "enemy", word: enemies[4].word, correction: enemies[4].correction, x: 0.82, y: 0.24, speed: 0.028, variant: 1 },
      { id: 3, kind: "enemy", word: enemies[3].word, correction: enemies[3].correction, x: 0.32, y: 0.45, speed: 0.024, variant: 2 },
      { id: 4, kind: "friendly", word: friendlies[0], x: 0.12, y: 0.67, speed: 0.022, variant: 0 },
      { id: 5, kind: "friendly", word: friendlies[1], x: 0.86, y: 0.67, speed: 0.023, variant: 1 },
      { id: 6, kind: "friendly", word: friendlies[2], x: 0.73, y: 0.51, speed: 0.021, variant: 2 },
    ],
    bursts: [
      { id: 7, kind: "correct", word: "ბოლო ვადა", detail: "დედლაინი → ბოლო ვადა  +50", x: 0.5, y: 0.37, startedAt: performance.now() },
    ],
    score: 1450,
    hp: 100,
    wave: 2,
    combo: 3,
    destroyedInWave: 0,
    lastSpawnAt: performance.now(),
    lastShotAt: 0,
    lastFrameAt: performance.now(),
    running: true,
    nextId: 8,
  };
}

function createRestartedEngine(): Engine {
  return {
    playerX: 0.5,
    left: false,
    right: false,
    firing: false,
    bullets: [],
    entities: [],
    bursts: [],
    score: 0,
    hp: 100,
    wave: 1,
    combo: 1,
    destroyedInWave: 0,
    lastSpawnAt: 0,
    lastShotAt: 0,
    lastFrameAt: performance.now(),
    running: true,
    nextId: 1,
  };
}

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const corner = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + corner, y);
  context.lineTo(x + width - corner, y);
  context.quadraticCurveTo(x + width, y, x + width, y + corner);
  context.lineTo(x + width, y + height - corner);
  context.quadraticCurveTo(x + width, y + height, x + width - corner, y + height);
  context.lineTo(x + corner, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - corner);
  context.lineTo(x, y + corner);
  context.quadraticCurveTo(x, y, x + corner, y);
  context.closePath();
}

function drawArena(context: CanvasRenderingContext2D, width: number, height: number) {
  const arenaGradient = context.createLinearGradient(0, 0, width, height);
  arenaGradient.addColorStop(0, "#191f27");
  arenaGradient.addColorStop(1, "#10161c");
  context.fillStyle = arenaGradient;
  context.fillRect(0, 0, width, height);

  context.strokeStyle = "rgba(255, 255, 255, 0.075)";
  context.lineWidth = 1;
  const grid = width < 600 ? 28 : 40;
  for (let x = 0; x <= width; x += grid) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }
  for (let y = 0; y <= height; y += grid) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }
}

function drawTurret(context: CanvasRenderingContext2D, x: number, y: number, mobile: boolean) {
  const scale = mobile ? 0.76 : 1;
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.shadowColor = "rgba(158, 42, 43, 0.72)";
  context.shadowBlur = 20;
  context.strokeStyle = "#c23b3d";
  context.fillStyle = "rgba(158, 42, 43, 0.13)";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(0, -42);
  context.lineTo(26, -28);
  context.lineTo(35, 3);
  context.lineTo(22, 28);
  context.lineTo(0, 39);
  context.lineTo(-22, 28);
  context.lineTo(-35, 3);
  context.lineTo(-26, -28);
  context.closePath();
  context.fill();
  context.stroke();

  context.shadowBlur = 12;
  context.fillStyle = "#9e2a2b";
  context.beginPath();
  context.arc(0, 13, 9, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#f4b4b4";
  context.beginPath();
  context.arc(0, 13, 3, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "rgba(245, 113, 113, 0.85)";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(0, -42);
  context.lineTo(0, -24);
  context.stroke();
  context.restore();
}

function drawEnemy(
  context: CanvasRenderingContext2D,
  entity: GameEntity,
  width: number,
  height: number,
  mobile: boolean,
) {
  const fontSize = mobile ? 14 : 17;
  context.save();
  context.font = `700 ${fontSize}px "Noto Sans Georgian", sans-serif`;
  const textWidth = context.measureText(entity.word).width;
  const pillWidth = textWidth + (mobile ? 24 : 38);
  const pillHeight = mobile ? 36 : 47;
  const x = entity.x * width - pillWidth / 2;
  const y = entity.y * height - pillHeight / 2;
  const color = entity.variant % 3 === 1 ? "#9e2a2b" : "#d97706";

  context.shadowColor = color;
  context.shadowBlur = mobile ? 13 : 19;
  roundedRect(context, x, y, pillWidth, pillHeight, pillHeight / 2);
  context.fillStyle = color;
  context.fill();
  context.shadowBlur = 0;
  context.strokeStyle = "rgba(255, 255, 255, 0.55)";
  context.lineWidth = 1;
  context.stroke();
  context.fillStyle = "#fff9f0";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(entity.word, entity.x * width, entity.y * height + 1);
  context.restore();
}

function drawFriendly(
  context: CanvasRenderingContext2D,
  entity: GameEntity,
  width: number,
  height: number,
  mobile: boolean,
) {
  const radius = mobile ? 28 : 43;
  const x = entity.x * width;
  const y = entity.y * height;
  context.save();
  context.shadowColor = "rgba(45, 106, 79, 0.8)";
  context.shadowBlur = mobile ? 14 : 18;
  context.fillStyle = "#2d6a4f";
  context.strokeStyle = "rgba(255, 255, 255, 0.56)";
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.shadowBlur = 0;
  context.fillStyle = "#fff";
  context.font = `700 ${mobile ? 12 : 17}px "Noto Sans Georgian", sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(entity.word, x, y);

  context.font = `500 ${mobile ? 9 : 12}px "Noto Sans Georgian", sans-serif`;
  const tag = "ადაპტირებული — არ ესროლო!";
  const tagWidth = Math.min(context.measureText(tag).width + 20, mobile ? 102 : 220);
  const tagHeight = mobile ? 20 : 27;
  roundedRect(context, x - tagWidth / 2, y + radius + 7, tagWidth, tagHeight, 99);
  context.fillStyle = "#161b22";
  context.fill();
  context.strokeStyle = "#2d6a4f";
  context.stroke();
  context.fillStyle = "#fff";
  context.fillText(tag, x, y + radius + 7 + tagHeight / 2, tagWidth - 10);
  context.restore();
}

function drawBurst(
  context: CanvasRenderingContext2D,
  burst: Burst,
  width: number,
  height: number,
  now: number,
  mobile: boolean,
) {
  const age = (now - burst.startedAt) / 1000;
  if (age > 1.25) return;
  const progress = Math.min(age / 1.25, 1);
  const alpha = 1 - progress;
  const x = burst.x * width;
  const y = burst.y * height - progress * 22;
  const good = burst.kind === "correct";
  context.save();
  context.globalAlpha = alpha;
  context.strokeStyle = good ? "#4ade80" : "#ef4444";
  context.lineWidth = 2;
  for (let index = 0; index < 12; index += 1) {
    const angle = (Math.PI * 2 * index) / 12;
    const distance = 30 + progress * 44;
    context.beginPath();
    context.moveTo(x + Math.cos(angle) * distance * 0.55, y + Math.sin(angle) * distance * 0.55);
    context.lineTo(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance);
    context.stroke();
  }

  context.font = `700 ${mobile ? 15 : 20}px "Noto Sans Georgian", sans-serif`;
  const wordWidth = context.measureText(burst.word).width + (mobile ? 28 : 40);
  roundedRect(context, x - wordWidth / 2, y - 22, wordWidth, mobile ? 42 : 50, 99);
  context.fillStyle = good ? "#2d6a4f" : "#9e2a2b";
  context.shadowColor = context.fillStyle;
  context.shadowBlur = 18;
  context.fill();
  context.shadowBlur = 0;
  context.strokeStyle = "rgba(255,255,255,.5)";
  context.stroke();
  context.fillStyle = "#fff";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(burst.word, x, y + (mobile ? -1 : 3));

  context.font = `500 ${mobile ? 9 : 12}px "JetBrains Mono", sans-serif`;
  context.fillStyle = "rgba(255,255,255,.78)";
  context.fillText(burst.detail, x, y + (mobile ? 35 : 43), width * 0.84);
  context.restore();
}

function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4 8h3l4-3v10l-4-3H4V8Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      {muted ? (
        <path d="m14 8 4 4m0-4-4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      ) : (
        <>
          <path d="M14 7.5a4 4 0 0 1 0 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M16 5a7.2 7.2 0 0 1 0 10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

function ExpandIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M7.5 3H3v4.5M12.5 3H17v4.5M3 12.5V17h4.5M17 12.5V17h-4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ArcadeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const arenaRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const mutedRef = useRef(false);
  const engineRef = useRef<Engine>(createInitialEngine());
  const [hud, setHud] = useState<HudState>({ hp: 100, wave: 2, score: 1450, combo: 3 });
  const [status, setStatus] = useState<GameStatus>("playing");
  const [muted, setMuted] = useState(false);
  const [fullScreen, setFullScreen] = useState(false);
  const [bestScore, setBestScore] = useState(0);

  const syncHud = useCallback(() => {
    const engine = engineRef.current;
    setHud({ hp: engine.hp, wave: engine.wave, score: engine.score, combo: engine.combo });
  }, []);

  const playSound = useCallback((kind: SoundKind) => {
    if (mutedRef.current) return;
    const audio = audioRef.current ?? new AudioContext();
    audioRef.current = audio;
    void audio.resume();

    const start = audio.currentTime;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const settings = {
      shot: { from: 520, to: 190, duration: 0.1, volume: 0.055, wave: "square" as OscillatorType },
      hit: { from: 320, to: 760, duration: 0.18, volume: 0.07, wave: "triangle" as OscillatorType },
      damage: { from: 130, to: 72, duration: 0.28, volume: 0.09, wave: "sawtooth" as OscillatorType },
      wave: { from: 360, to: 720, duration: 0.3, volume: 0.06, wave: "sine" as OscillatorType },
    }[kind];

    oscillator.type = settings.wave;
    oscillator.frequency.setValueAtTime(settings.from, start);
    oscillator.frequency.exponentialRampToValueAtTime(settings.to, start + settings.duration);
    gain.gain.setValueAtTime(settings.volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + settings.duration);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + settings.duration);
  }, []);

  const finishGame = useCallback((result: Exclude<GameStatus, "playing">) => {
    const engine = engineRef.current;
    if (!engine.running) return;
    engine.running = false;
    engine.left = false;
    engine.right = false;
    engine.firing = false;

    let savedScore = engine.score;
    try {
      const previous = Number(window.localStorage.getItem(highScoreKey) ?? 0);
      savedScore = Math.max(Number.isFinite(previous) ? previous : 0, engine.score);
      window.localStorage.setItem(highScoreKey, String(savedScore));
    } catch (error) {
      console.warn("Failed to persist the arcade high score.", error);
    }
    setBestScore(savedScore);
    setStatus(result);
    syncHud();
  }, [syncHud]);

  const fire = useCallback(() => {
    const engine = engineRef.current;
    const now = performance.now();
    if (!engine.running || now - engine.lastShotAt < 155) return;
    engine.lastShotAt = now;
    engine.bullets.push({
      id: engine.nextId++,
      x: engine.playerX,
      y: 0.85,
      previousY: 0.85,
    });
    playSound("shot");
  }, [playSound]);

  const restart = useCallback(() => {
    engineRef.current = createRestartedEngine();
    setHud({ hp: 100, wave: 1, score: 0, combo: 1 });
    setStatus("playing");
  }, []);

  const toggleSound = useCallback(() => {
    mutedRef.current = !mutedRef.current;
    setMuted(mutedRef.current);
    if (!mutedRef.current) playSound("hit");
  }, [playSound]);

  const toggleFullScreen = useCallback(() => {
    const arena = arenaRef.current;
    if (!arena) return;
    const operation = document.fullscreenElement
      ? document.exitFullscreen()
      : arena.requestFullscreen();
    void operation.catch((error: unknown) => {
      console.warn("Fullscreen mode could not be changed.", error);
    });
  }, []);

  useEffect(() => {
    const onFullScreenChange = () => setFullScreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFullScreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullScreenChange);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let animationFrame = 0;
    let canvasWidth = 1;
    let canvasHeight = 1;

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvasWidth = Math.max(bounds.width, 1);
      canvasHeight = Math.max(bounds.height, 1);
      canvas.width = Math.round(canvasWidth * pixelRatio);
      canvas.height = Math.round(canvasHeight * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const keyDown = (event: KeyboardEvent) => {
      const engine = engineRef.current;
      if (event.code === "ArrowLeft" || event.code === "ArrowRight" || event.code === "Space") {
        event.preventDefault();
      }
      if (event.code === "ArrowLeft") engine.left = true;
      if (event.code === "ArrowRight") engine.right = true;
      if (event.code === "Space") {
        engine.firing = true;
        fire();
      }
    };
    const keyUp = (event: KeyboardEvent) => {
      const engine = engineRef.current;
      if (event.code === "ArrowLeft") engine.left = false;
      if (event.code === "ArrowRight") engine.right = false;
      if (event.code === "Space") engine.firing = false;
    };
    const releaseControls = () => {
      const engine = engineRef.current;
      engine.left = false;
      engine.right = false;
      engine.firing = false;
    };
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);
    window.addEventListener("blur", releaseControls);

    const spawnEntity = (now: number) => {
      const engine = engineRef.current;
      if (engine.entities.length >= 9 || now - engine.lastSpawnAt < Math.max(950, 2100 - engine.wave * 130)) return;
      engine.lastSpawnAt = now;
      const friendly = Math.random() < 0.3;
      const variant = Math.floor(Math.random() * (friendly ? friendlies.length : enemies.length));

      if (friendly) {
        engine.entities.push({
          id: engine.nextId++,
          kind: "friendly",
          word: friendlies[variant],
          x: 0.1 + Math.random() * 0.8,
          y: -0.08,
          speed: 0.023 + engine.wave * 0.0015,
          variant,
        });
        return;
      }

      const enemy = enemies[variant];
      engine.entities.push({
        id: engine.nextId++,
        kind: "enemy",
        word: enemy.word,
        correction: enemy.correction,
        x: 0.12 + Math.random() * 0.76,
        y: -0.08,
        speed: 0.025 + engine.wave * 0.0022,
        variant,
      });
    };

    const draw = (now: number) => {
      const engine = engineRef.current;
      const mobile = canvasWidth < 600;
      drawArena(context, canvasWidth, canvasHeight);

      for (const bullet of engine.bullets) {
        const x = bullet.x * canvasWidth;
        const y = bullet.y * canvasHeight;
        context.save();
        context.shadowColor = "#ff4d4f";
        context.shadowBlur = 13;
        context.strokeStyle = "#9e2a2b";
        context.lineWidth = mobile ? 4 : 5;
        context.beginPath();
        context.moveTo(x, Math.min(bullet.previousY * canvasHeight, y + 36));
        context.lineTo(x, y);
        context.stroke();
        context.strokeStyle = "rgba(255,255,255,.88)";
        context.lineWidth = 1.5;
        context.stroke();
        context.restore();
      }

      for (const entity of engine.entities) {
        if (entity.kind === "enemy") {
          drawEnemy(context, entity, canvasWidth, canvasHeight, mobile);
        } else {
          drawFriendly(context, entity, canvasWidth, canvasHeight, mobile);
        }
      }

      for (const burst of engine.bursts) {
        drawBurst(context, burst, canvasWidth, canvasHeight, now, mobile);
      }

      drawTurret(context, engine.playerX * canvasWidth, canvasHeight * 0.9, mobile);
    };

    const update = (now: number, deltaSeconds: number) => {
      const engine = engineRef.current;
      if (!engine.running) return;
      engine.lastFrameAt = now;
      const direction = Number(engine.right) - Number(engine.left);
      engine.playerX = Math.max(0.06, Math.min(0.94, engine.playerX + direction * deltaSeconds * 0.56));
      if (engine.firing) fire();

      spawnEntity(now);

      engine.entities.forEach((entity) => {
        entity.y += entity.speed * deltaSeconds;
      });

      engine.bullets.forEach((bullet) => {
        bullet.previousY = bullet.y;
        bullet.y -= deltaSeconds * 1.16;
      });

      const removedEntities = new Set<number>();
      const removedBullets = new Set<number>();
      for (const bullet of engine.bullets) {
        for (const entity of engine.entities) {
          if (removedEntities.has(entity.id)) continue;
          const mobile = canvasWidth < 600;
          context.font = `700 ${mobile ? 14 : 17}px "Noto Sans Georgian", sans-serif`;
          const entityHalfWidth = entity.kind === "enemy"
            ? (context.measureText(entity.word).width + (mobile ? 24 : 38)) / canvasWidth / 2
            : (mobile ? 34 : 50) / canvasWidth;
          const verticalRadius = entity.kind === "enemy"
            ? (mobile ? 18 : 24) / canvasHeight
            : (mobile ? 34 : 50) / canvasHeight;
          const crossesTop = bullet.y <= entity.y + verticalRadius;
          const crossesBottom = bullet.previousY >= entity.y - verticalRadius;
          if (Math.abs(bullet.x - entity.x) <= entityHalfWidth && crossesTop && crossesBottom) {
            removedBullets.add(bullet.id);
            removedEntities.add(entity.id);
            if (entity.kind === "enemy") {
              engine.score += 50 * engine.combo;
              engine.combo = Math.min(5, engine.combo + 1);
              engine.destroyedInWave += 1;
              engine.bursts.push({
                id: engine.nextId++,
                kind: "correct",
                word: entity.correction ?? entity.word,
                detail: `${entity.word} → ${entity.correction ?? entity.word}  +${50 * Math.max(1, engine.combo - 1)}`,
                x: entity.x,
                y: entity.y,
                startedAt: now,
              });
              playSound("hit");

              if (engine.destroyedInWave >= 6) {
                engine.destroyedInWave = 0;
                engine.wave += 1;
                engine.hp = Math.min(100, engine.hp + 10);
                playSound("wave");
                if (engine.wave > 5) {
                  finishGame("victory");
                  break;
                }
              }
            } else {
              engine.hp = Math.max(0, engine.hp - 25);
              engine.combo = 1;
              engine.bursts.push({
                id: engine.nextId++,
                kind: "damage",
                word: "არ ესროლო!",
                detail: `${entity.word} ადაპტირებულია  −25 HP`,
                x: entity.x,
                y: entity.y,
                startedAt: now,
              });
              playSound("damage");
              if (engine.hp === 0) {
                finishGame("over");
                break;
              }
            }
            syncHud();
            break;
          }
        }
      }

      for (const entity of engine.entities) {
        if (removedEntities.has(entity.id) || entity.y <= 0.94) continue;
        removedEntities.add(entity.id);
        if (entity.kind === "enemy") {
          engine.hp = Math.max(0, engine.hp - 20);
          engine.combo = 1;
          engine.bursts.push({
            id: engine.nextId++,
            kind: "damage",
            word: "ბასტიონი დაზიანდა",
            detail: `${entity.word}  −20 HP`,
            x: entity.x,
            y: 0.76,
            startedAt: now,
          });
          playSound("damage");
          if (engine.hp === 0) finishGame("over");
          syncHud();
        }
      }

      engine.entities = engine.entities.filter((entity) => !removedEntities.has(entity.id));
      engine.bullets = engine.bullets.filter((bullet) => !removedBullets.has(bullet.id) && bullet.y > -0.08);
      engine.bursts = engine.bursts.filter((burst) => now - burst.startedAt < 1300);
    };

    const frame = (now: number) => {
      const engine = engineRef.current;
      const deltaSeconds = Math.min((now - engine.lastFrameAt) / 1000, 0.034);
      update(now, Math.max(deltaSeconds, 0));
      draw(now);
      animationFrame = window.requestAnimationFrame(frame);
    };

    animationFrame = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(animationFrame);
      observer.disconnect();
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
      window.removeEventListener("blur", releaseControls);
    };
  }, [finishGame, fire, playSound, syncHud]);

  useEffect(() => {
    return () => {
      const audio = audioRef.current;
      if (audio) void audio.close();
    };
  }, []);

  const setDirection = (direction: "left" | "right", active: boolean) => {
    engineRef.current[direction] = active;
  };

  const setFiring = (active: boolean) => {
    engineRef.current.firing = active;
    if (active) fire();
  };

  return (
    <section className={styles.arcadeShell} aria-labelledby="arcade-title">
      <div className={styles.headerBar}>
        <div className={styles.titleGroup}>
          <h1 id="arcade-title">ბარბარიზმების ბასტიონი</h1>
          <span className={styles.canvasBadge}><i />2D Canvas • 60 FPS</span>
        </div>
        <button type="button" className={styles.fullScreenButton} onClick={toggleFullScreen}>
          <ExpandIcon />
          {fullScreen ? "ეკრანის დასრულება" : "სრული ეკრანი"}
        </button>
      </div>

      <div ref={arenaRef} className={styles.arena}>
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          aria-label="ბარბარიზმების ბასტიონი — ისროდნენ ბარბარიზმებზე და დაიცავით ადაპტირებული ნასესხობები"
        >
          თქვენი ბრაუზერი HTML5 Canvas-ს არ უჭერს მხარს.
        </canvas>

        <div className={styles.hud}>
          <div className={styles.hudStats}>
            <div className={`${styles.hudPanel} ${styles.shieldPanel}`}>
              <span>ბასტიონი: {hud.hp}%</span>
              <span className={styles.healthTrack} aria-label={`ბასტიონის სიმტკიცე ${hud.hp} პროცენტი`}>
                <i style={{ width: `${hud.hp}%` }} className={hud.hp <= 35 ? styles.healthDanger : undefined} />
              </span>
            </div>
            <div className={styles.hudPanel}>ტალღა: {hud.wave}/5</div>
            <div className={styles.hudPanel}><strong>ქულა: {hud.score.toLocaleString("en-US")}</strong></div>
            <div className={`${styles.hudPanel} ${styles.comboPanel}`}>x{hud.combo}</div>
          </div>
          <button
            type="button"
            className={styles.soundButton}
            onClick={toggleSound}
            aria-label={muted ? "ხმის ჩართვა" : "ხმის გამორთვა"}
            aria-pressed={muted}
          >
            <SoundIcon muted={muted} />
          </button>
        </div>

        <div className={styles.touchMoveControls}>
          <button
            type="button"
            aria-label="მარცხნივ მოძრაობა"
            onPointerDown={() => setDirection("left", true)}
            onPointerUp={() => setDirection("left", false)}
            onPointerCancel={() => setDirection("left", false)}
            onPointerLeave={() => setDirection("left", false)}
          >
            ◀
          </button>
          <button
            type="button"
            aria-label="მარჯვნივ მოძრაობა"
            onPointerDown={() => setDirection("right", true)}
            onPointerUp={() => setDirection("right", false)}
            onPointerCancel={() => setDirection("right", false)}
            onPointerLeave={() => setDirection("right", false)}
          >
            ▶
          </button>
        </div>
        <button
          type="button"
          className={styles.fireButton}
          onPointerDown={() => setFiring(true)}
          onPointerUp={() => setFiring(false)}
          onPointerCancel={() => setFiring(false)}
          onPointerLeave={() => setFiring(false)}
        >
          გასროლა
        </button>

        {status !== "playing" && (
          <div className={styles.endOverlay} role="dialog" aria-modal="true" aria-labelledby="game-result-title">
            <div className={styles.endCard}>
              <span>{status === "victory" ? "MISSION COMPLETE" : "GAME OVER"}</span>
              <h2 id="game-result-title">{status === "victory" ? "ბასტიონი დაცულია" : "ბასტიონი დაეცა"}</h2>
              <p>
                {status === "victory"
                  ? "შენ ხუთივე ტალღა გაიარე და სწორი ფორმები აღადგინე."
                  : "ადაპტირებულ სიტყვებს არ ესროლო — ისინი ბასტიონს ზიანს აყენებენ."}
              </p>
              <div className={styles.resultScores}>
                <div><strong>{hud.score.toLocaleString("en-US")}</strong><span>ქულა</span></div>
                <div><strong>{bestScore.toLocaleString("en-US")}</strong><span>რეკორდი</span></div>
              </div>
              <button type="button" onClick={restart}>თავიდან დაწყება</button>
            </div>
          </div>
        )}
      </div>

      <div className={styles.legendBar}>
        <div><i className={styles.enemyDot} /><span>ბარბარიზმი / კალკი — ესროლე</span></div>
        <div><i className={styles.friendlyDot} /><span>ადაპტირებული — არ ესროლო!</span></div>
        <div><i className={styles.laserDot} /><span>ლაზერი — ბასტიონის ცეცხლი</span></div>
        <span className={styles.keysHint}>← → · SPACE</span>
      </div>
    </section>
  );
}
