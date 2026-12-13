import React, { useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';

const SPRITE_W = 92;
const SPRITE_H = 112;
const VIEWPORT_PAD = 20;
const CURSOR_OFFSET = 78;
const CRUISE_SPEED = 128; // Smooth aerial cruise speed (px/s)
const FOLLOW_SPEED = 165; // Quick flight toward cursor (px/s)

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function pickFlightWaypoint(curX: number, curY: number, vw: number, vh: number) {
  const minX = VIEWPORT_PAD;
  const maxX = Math.max(minX + 60, vw - SPRITE_W - VIEWPORT_PAD);
  const minY = VIEWPORT_PAD;
  const maxY = Math.max(minY + 60, vh - SPRITE_H - VIEWPORT_PAD * 2);
  const minDist = Math.min(340, Math.max(160, vw * 0.4));

  for (let i = 0; i < 10; i++) {
    const x = minX + Math.random() * (maxX - minX);
    const y = minY + Math.random() * (maxY - minY);
    if (Math.hypot(x - curX, y - curY) >= minDist) {
      return { x, y };
    }
  }
  return {
    x: minX + Math.random() * (maxX - minX),
    y: minY + Math.random() * (maxY - minY),
  };
}

/**
 * Flying 2D Doraemon companion with a spinning bamboo-copter (Take-copter / chong chóng tre).
 * Gracefully glides across the entire viewport in curved arcs, follows the cursor when moved,
 * and boosts upward on clicks before resuming autonomous flight around the map.
 */
export const DoraemonCompanion: React.FC = () => {
  const { state } = useApp();
  const showCompanion = state.settings.showDragon && state.settings.companionCharacter === 'doraemon';

  const actorRef = useRef<HTMLDivElement | null>(null);
  const spriteWrapRef = useRef<HTMLDivElement | null>(null);
  const rotorRef = useRef<SVGGElement | null>(null);
  const rotorBlurRef = useRef<SVGEllipseElement | null>(null);
  const armLRef = useRef<SVGGElement | null>(null);
  const armRRef = useRef<SVGGElement | null>(null);
  const feetRef = useRef<SVGGElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!showCompanion) return undefined;

    let vw = window.innerWidth;
    let vh = window.innerHeight;

    const pos = {
      x: clamp(vw - 160, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vw - SPRITE_W - VIEWPORT_PAD)),
      y: clamp(vh * 0.25, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vh - SPRITE_H - VIEWPORT_PAD)),
    };
    const vel = { x: 0, y: 0 };
    const pointer = {
      x: pos.x + SPRITE_W * 0.5,
      y: pos.y + SPRITE_H * 0.5,
      lastMoveAt: 0,
    };

    let mode: 'cruise' | 'follow' | 'hover' = 'cruise';
    let waypoint = pickFlightWaypoint(pos.x, pos.y, vw, vh);
    let hoverUntil = 0;

    let facingTarget = waypoint.x >= pos.x ? 1 : -1;
    let facingScaleX = facingTarget;
    let bladePhase = 0;
    let hoverPhase = 0;
    let boostY = 0;
    let boostVy = 0;
    let boostTimer = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y) > 12) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.lastMoveAt = performance.now();
        mode = 'follow';
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.lastMoveAt = performance.now();
      mode = 'follow';
      boostVy = 180;
      boostTimer = 0.65;
    };

    const onResize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      pos.x = clamp(pos.x, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vw - SPRITE_W - VIEWPORT_PAD));
      pos.y = clamp(pos.y, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vh - SPRITE_H - VIEWPORT_PAD));
      waypoint = {
        x: clamp(waypoint.x, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vw - SPRITE_W - VIEWPORT_PAD)),
        y: clamp(waypoint.y, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vh - SPRITE_H - VIEWPORT_PAD)),
      };
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('resize', onResize);

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (mode === 'follow' && now - pointer.lastMoveAt > 2400) {
        waypoint = pickFlightWaypoint(pos.x, pos.y, vw, vh);
        mode = 'cruise';
      }

      let goalX = pos.x;
      let goalY = pos.y;
      let maxSpeed = CRUISE_SPEED;

      if (mode === 'follow') {
        const cx = pos.x + SPRITE_W * 0.5;
        const cy = pos.y + SPRITE_H * 0.52;
        const dx = cx - pointer.x;
        const dy = cy - pointer.y;
        const d = Math.hypot(dx, dy) || 1;
        const anchorX = pointer.x + (dx / d) * CURSOR_OFFSET;
        const anchorY = pointer.y + (dy / d) * CURSOR_OFFSET - 14;
        goalX = clamp(
          anchorX - SPRITE_W * 0.5,
          VIEWPORT_PAD,
          Math.max(VIEWPORT_PAD, vw - SPRITE_W - VIEWPORT_PAD)
        );
        goalY = clamp(
          anchorY - SPRITE_H * 0.52,
          VIEWPORT_PAD,
          Math.max(VIEWPORT_PAD, vh - SPRITE_H - VIEWPORT_PAD)
        );
        maxSpeed = FOLLOW_SPEED;
      } else if (mode === 'cruise') {
        goalX = waypoint.x;
        goalY = waypoint.y;
        maxSpeed = CRUISE_SPEED;
        if (Math.hypot(goalX - pos.x, goalY - pos.y) < 18) {
          mode = 'hover';
          hoverUntil = now + 900 + Math.random() * 900;
        }
      } else {
        if (now >= hoverUntil) {
          waypoint = pickFlightWaypoint(pos.x, pos.y, vw, vh);
          mode = 'cruise';
        }
      }

      const toGoalX = goalX - pos.x;
      const toGoalY = goalY - pos.y;
      const distGoal = Math.hypot(toGoalX, toGoalY);

      const desiredSpeed =
        mode === 'hover' || distGoal < 6
          ? 0
          : Math.min(maxSpeed, distGoal * 1.6);
      const desiredVx = distGoal > 0.001 ? (toGoalX / distGoal) * desiredSpeed : 0;
      const desiredVy = distGoal > 0.001 ? (toGoalY / distGoal) * desiredSpeed : 0;

      // Gentle inertia for airy helicopter flight
      const accelSmooth = 1 - Math.exp(-3.6 * dt);
      vel.x += (desiredVx - vel.x) * accelSmooth;
      vel.y += (desiredVy - vel.y) * accelSmooth;

      pos.x = clamp(
        pos.x + vel.x * dt,
        VIEWPORT_PAD,
        Math.max(VIEWPORT_PAD, vw - SPRITE_W - VIEWPORT_PAD)
      );
      pos.y = clamp(
        pos.y + vel.y * dt,
        VIEWPORT_PAD,
        Math.max(VIEWPORT_PAD, vh - SPRITE_H - VIEWPORT_PAD)
      );

      const speed = Math.hypot(vel.x, vel.y);
      const speedRatio = clamp(speed / FOLLOW_SPEED, 0, 1);

      if (vel.x > 12) facingTarget = 1;
      else if (vel.x < -12) facingTarget = -1;
      facingScaleX += (facingTarget - facingScaleX) * (1 - Math.exp(-8 * dt));

      if (boostTimer > 0) boostTimer = Math.max(0, boostTimer - dt);
      if (boostY > 0 || boostVy !== 0) {
        boostVy -= 520 * dt;
        boostY += boostVy * dt;
        if (boostY <= 0) {
          boostY = 0;
          boostVy = 0;
        }
      }

      // Spin bamboo-copter rotor & gentle hover bobbing
      const rotorSpeed = 24 + speedRatio * 14 + (boostTimer > 0 ? 18 : 0);
      bladePhase += dt * rotorSpeed;
      hoverPhase += dt * 3.4;

      const hoverBob = Math.sin(hoverPhase) * 4.5;
      const bankTilt = clamp((vel.x / FOLLOW_SPEED) * 16 * facingScaleX, -18, 18);
      const bladeScaleX = Math.cos(bladePhase);
      const blurOpacity = 0.28 + Math.abs(Math.sin(bladePhase * 2)) * 0.22;

      if (actorRef.current) {
        actorRef.current.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(
          1
        )}px, 0)`;
      }

      if (spriteWrapRef.current) {
        spriteWrapRef.current.style.transform = `translateY(${(
          hoverBob - boostY
        ).toFixed(1)}px) rotate(${(bankTilt * facingScaleX).toFixed(
          2
        )}deg) scaleX(${facingScaleX.toFixed(3)})`;
      }

      if (rotorRef.current) {
        rotorRef.current.setAttribute(
          'transform',
          `translate(46, 10) scale(${bladeScaleX.toFixed(3)}, 1)`
        );
      }

      if (rotorBlurRef.current) {
        rotorBlurRef.current.setAttribute('opacity', blurOpacity.toFixed(2));
      }

      if (armLRef.current && armRRef.current) {
        const armWave = Math.sin(hoverPhase * 1.4) * 7 + speedRatio * 10;
        armLRef.current.setAttribute('transform', `rotate(${armWave.toFixed(1)} 28 65)`);
        armRRef.current.setAttribute('transform', `rotate(${(-armWave).toFixed(1)} 64 65)`);
      }

      if (feetRef.current) {
        const kick = Math.sin(hoverPhase * 2) * (1.8 + speedRatio * 2.5);
        feetRef.current.setAttribute('transform', `translate(0, ${kick.toFixed(1)})`);
      }

      if (shadowRef.current) {
        const altScale = clamp(0.82 - (boostY - hoverBob) / 160, 0.45, 0.95);
        const altOp = clamp(0.45 - (boostY - hoverBob) / 140, 0.18, 0.55);
        shadowRef.current.style.transform = `translateX(-50%) scale(${altScale.toFixed(3)})`;
        shadowRef.current.style.opacity = altOp.toFixed(2);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
    };
  }, [showCompanion]);

  if (!showCompanion) return null;

  return (
    <div
      ref={actorRef}
      aria-hidden="true"
      style={{ width: SPRITE_W, height: SPRITE_H, willChange: 'transform' }}
      className="fixed top-0 left-0 pointer-events-none z-20 select-none"
    >
      {/* Altitude shadow */}
      <div
        ref={shadowRef}
        style={{ transform: 'translateX(-50%)' }}
        className="absolute bottom-0 left-1/2 w-12 h-2 rounded-full bg-black/20 dark:bg-black/45 blur-[3px]"
      />

      {/* Flying Doraemon SVG */}
      <div
        ref={spriteWrapRef}
        style={{ transformOrigin: '50% 45%', willChange: 'transform' }}
        className="relative w-full h-full drop-shadow-[0_4px_8px_rgba(0,0,0,0.22)]"
      >
        <svg viewBox="0 0 92 112" className="w-full h-full overflow-visible">
          {/* Bamboo-copter spin blur disc */}
          <ellipse
            ref={rotorBlurRef}
            cx="46"
            cy="10"
            rx="24"
            ry="4.2"
            fill="#fde047"
            opacity="0.35"
          />

          {/* Bamboo-copter stem */}
          <rect
            x="44.2"
            y="10"
            width="3.6"
            height="12"
            rx="1.5"
            fill="#f59e0b"
            stroke="#1e293b"
            strokeWidth="1.4"
          />
          <ellipse
            cx="46"
            cy="21.5"
            rx="5.5"
            ry="2.2"
            fill="#fbbf24"
            stroke="#1e293b"
            strokeWidth="1.4"
          />

          {/* Spinning Bamboo-copter blade */}
          <g ref={rotorRef} transform="translate(46, 10) scale(1, 1)">
            <rect
              x="-22"
              y="-2.4"
              width="44"
              height="4.8"
              rx="2.4"
              fill="#facc15"
              stroke="#1e293b"
              strokeWidth="1.4"
            />
            <circle cx="0" cy="0" r="2.8" fill="#fef08a" stroke="#1e293b" strokeWidth="1.3" />
          </g>

          {/* Red tail */}
          <circle
            cx="22"
            cy="83"
            r="4.5"
            fill="#ef4444"
            stroke="#1e293b"
            strokeWidth="1.5"
          />

          {/* Left Arm (back) */}
          <g ref={armLRef}>
            <path
              d="M29 63 C20 62 15 67 17 73 C19 76 24 75 29 70 Z"
              fill="#0096e0"
              stroke="#1e293b"
              strokeWidth="1.6"
            />
            <circle
              cx="16.5"
              cy="71"
              r="5.2"
              fill="#ffffff"
              stroke="#1e293b"
              strokeWidth="1.6"
            />
          </g>

          {/* Feet */}
          <g ref={feetRef}>
            <ellipse
              cx="36"
              cy="94"
              rx="8.5"
              ry="4.8"
              fill="#ffffff"
              stroke="#1e293b"
              strokeWidth="1.6"
            />
            <ellipse
              cx="56"
              cy="94"
              rx="8.5"
              ry="4.8"
              fill="#ffffff"
              stroke="#1e293b"
              strokeWidth="1.6"
            />
          </g>

          {/* Torso */}
          <path
            d="M27 61 C26 83 31 92 46 92 C61 92 66 83 65 61 Z"
            fill="#0096e0"
            stroke="#1e293b"
            strokeWidth="1.8"
          />
          {/* White belly & 4D pocket */}
          <ellipse
            cx="47"
            cy="74"
            rx="14"
            ry="12.5"
            fill="#ffffff"
            stroke="#1e293b"
            strokeWidth="1.5"
          />
          <path
            d="M37 74 A10 9.5 0 0 0 57 74 Z"
            fill="#ffffff"
            stroke="#1e293b"
            strokeWidth="1.5"
          />

          {/* Right Arm (front) */}
          <g ref={armRRef}>
            <path
              d="M63 63 C72 58 78 62 76 68 C74 72 68 72 63 69 Z"
              fill="#0096e0"
              stroke="#1e293b"
              strokeWidth="1.6"
            />
            <circle
              cx="76"
              cy="65.5"
              r="5.2"
              fill="#ffffff"
              stroke="#1e293b"
              strokeWidth="1.6"
            />
          </g>

          {/* Head */}
          <circle
            cx="46"
            cy="42"
            r="23"
            fill="#0096e0"
            stroke="#1e293b"
            strokeWidth="1.8"
          />
          {/* White face */}
          <ellipse
            cx="47.5"
            cy="46.5"
            rx="18.5"
            ry="16.5"
            fill="#ffffff"
            stroke="#1e293b"
            strokeWidth="1.5"
          />

          {/* Eyes */}
          <ellipse
            cx="42"
            cy="31"
            rx="4.6"
            ry="5.8"
            fill="#ffffff"
            stroke="#1e293b"
            strokeWidth="1.5"
          />
          <ellipse
            cx="52"
            cy="31"
            rx="4.6"
            ry="5.8"
            fill="#ffffff"
            stroke="#1e293b"
            strokeWidth="1.5"
          />
          {/* Happy curved pupils */}
          <path
            d="M39.5 31.5 Q42 28.5 44.5 31.5"
            fill="none"
            stroke="#1e293b"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M49.5 31.5 Q52 28.5 54.5 31.5"
            fill="none"
            stroke="#1e293b"
            strokeWidth="1.7"
            strokeLinecap="round"
          />

          {/* Nose & vertical line */}
          <line x1="47.5" y1="40" x2="47.5" y2="51" stroke="#1e293b" strokeWidth="1.4" />
          <circle
            cx="47.5"
            cy="37"
            r="3.8"
            fill="#ef4444"
            stroke="#1e293b"
            strokeWidth="1.4"
          />
          <circle cx="46.2" cy="35.8" r="1.1" fill="#ffffff" />

          {/* Big happy smile */}
          <path
            d="M36 48 Q47.5 57 59 48"
            fill="none"
            stroke="#1e293b"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Whiskers */}
          <line x1="30" y1="41" x2="39" y2="42.5" stroke="#1e293b" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="29" y1="45.5" x2="38.5" y2="45.5" stroke="#1e293b" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="30" y1="50" x2="39" y2="48.5" stroke="#1e293b" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="56" y1="42.5" x2="65" y2="41" stroke="#1e293b" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="56.5" y1="45.5" x2="66" y2="45.5" stroke="#1e293b" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="56" y1="48.5" x2="65" y2="50" stroke="#1e293b" strokeWidth="1.2" strokeLinecap="round" />

          {/* Red collar & golden bell */}
          <rect
            x="29"
            y="59.5"
            width="34"
            height="4.6"
            rx="2.3"
            fill="#ef4444"
            stroke="#1e293b"
            strokeWidth="1.5"
          />
          <circle
            cx="47.5"
            cy="64.5"
            r="4.2"
            fill="#facc15"
            stroke="#1e293b"
            strokeWidth="1.4"
          />
          <line x1="45" y1="64.2" x2="50" y2="64.2" stroke="#1e293b" strokeWidth="1.1" />
          <circle cx="47.5" cy="65.8" r="0.9" fill="#1e293b" />
        </svg>
      </div>
    </div>
  );
};
