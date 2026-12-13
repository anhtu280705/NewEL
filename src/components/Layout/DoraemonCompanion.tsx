import React, { useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';

const SPRITE_W = 112;
const SPRITE_H = 130;
const VIEWPORT_PAD = 20;
const CURSOR_OFFSET = 86;
const CRUISE_SPEED = 128;
const FOLLOW_SPEED = 165;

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
    if (Math.hypot(x - curX, y - curY) >= minDist) return { x, y };
  }
  return {
    x: minX + Math.random() * (maxX - minX),
    y: minY + Math.random() * (maxY - minY),
  };
}

/**
 * Movie-style Doraemon in an aviator helmet with goggles and a green flight jacket,
 * lifted by a spinning bamboo-copter. Flies around the whole viewport, blinks,
 * looks toward where he is heading / the cursor, swings his arms, kicks his legs,
 * wags his tail, flaps his helmet ear-flaps and opens his mouth when boosting.
 */
export const DoraemonCompanion: React.FC = () => {
  const { state } = useApp();
  const showCompanion =
    state.settings.showDragon && state.settings.companionCharacter === 'doraemon';

  const actorRef = useRef<HTMLDivElement | null>(null);
  const spriteWrapRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const rotorRef = useRef<SVGGElement | null>(null);
  const rotorBlurRef = useRef<SVGEllipseElement | null>(null);
  const armLRef = useRef<SVGGElement | null>(null);
  const armRRef = useRef<SVGGElement | null>(null);
  const legLRef = useRef<SVGGElement | null>(null);
  const legRRef = useRef<SVGGElement | null>(null);
  const tailRef = useRef<SVGGElement | null>(null);
  const earLRef = useRef<SVGGElement | null>(null);
  const earRRef = useRef<SVGGElement | null>(null);
  const eyesRef = useRef<SVGGElement | null>(null);
  const pupilsRef = useRef<SVGGElement | null>(null);
  const mouthOpenRef = useRef<SVGGElement | null>(null);
  const bodyRef = useRef<SVGGElement | null>(null);

  useEffect(() => {
    if (!showCompanion) return undefined;

    let vw = window.innerWidth;
    let vh = window.innerHeight;

    const pos = {
      x: clamp(vw - 170, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vw - SPRITE_W - VIEWPORT_PAD)),
      y: clamp(vh * 0.25, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vh - SPRITE_H - VIEWPORT_PAD)),
    };
    const vel = { x: 0, y: 0 };
    const pointer = { x: pos.x + SPRITE_W / 2, y: pos.y + SPRITE_H / 2, lastMoveAt: 0 };

    let mode: 'cruise' | 'follow' | 'hover' = 'cruise';
    let waypoint = pickFlightWaypoint(pos.x, pos.y, vw, vh);
    let hoverUntil = 0;

    let facingTarget = waypoint.x >= pos.x ? 1 : -1;
    let facingScaleX = facingTarget;
    let bladePhase = 0;
    let hoverPhase = 0;
    let flapPhase = 0;
    let boostY = 0;
    let boostVy = 0;
    let boostTimer = 0;
    let nextBlinkAt = performance.now() + 1800;
    let blinkUntil = 0;
    let lookX = 0;
    let lookY = 0;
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
      boostVy = 190;
      boostTimer = 0.9;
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
        const cy = pos.y + SPRITE_H * 0.5;
        const dx = cx - pointer.x;
        const dy = cy - pointer.y;
        const d = Math.hypot(dx, dy) || 1;
        goalX = clamp(
          pointer.x + (dx / d) * CURSOR_OFFSET - SPRITE_W * 0.5,
          VIEWPORT_PAD,
          Math.max(VIEWPORT_PAD, vw - SPRITE_W - VIEWPORT_PAD)
        );
        goalY = clamp(
          pointer.y + (dy / d) * CURSOR_OFFSET - 14 - SPRITE_H * 0.5,
          VIEWPORT_PAD,
          Math.max(VIEWPORT_PAD, vh - SPRITE_H - VIEWPORT_PAD)
        );
        maxSpeed = FOLLOW_SPEED;
      } else if (mode === 'cruise') {
        goalX = waypoint.x;
        goalY = waypoint.y;
        if (Math.hypot(goalX - pos.x, goalY - pos.y) < 18) {
          mode = 'hover';
          hoverUntil = now + 900 + Math.random() * 900;
        }
      } else if (now >= hoverUntil) {
        waypoint = pickFlightWaypoint(pos.x, pos.y, vw, vh);
        mode = 'cruise';
      }

      const toGoalX = goalX - pos.x;
      const toGoalY = goalY - pos.y;
      const distGoal = Math.hypot(toGoalX, toGoalY);
      const desiredSpeed =
        mode === 'hover' || distGoal < 6 ? 0 : Math.min(maxSpeed, distGoal * 1.6);
      const desiredVx = distGoal > 0.001 ? (toGoalX / distGoal) * desiredSpeed : 0;
      const desiredVy = distGoal > 0.001 ? (toGoalY / distGoal) * desiredSpeed : 0;

      const accel = 1 - Math.exp(-3.6 * dt);
      vel.x += (desiredVx - vel.x) * accel;
      vel.y += (desiredVy - vel.y) * accel;

      pos.x = clamp(pos.x + vel.x * dt, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vw - SPRITE_W - VIEWPORT_PAD));
      pos.y = clamp(pos.y + vel.y * dt, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vh - SPRITE_H - VIEWPORT_PAD));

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

      bladePhase += dt * (24 + speedRatio * 14 + (boostTimer > 0 ? 18 : 0));
      hoverPhase += dt * 3.2;
      flapPhase += dt * (5 + speedRatio * 9);

      const hoverBob = Math.sin(hoverPhase) * 4.5;
      const bankTilt = clamp((vel.x / FOLLOW_SPEED) * 14 * facingScaleX, -16, 16);
      const bladeScaleX = Math.cos(bladePhase);

      // Eye look direction: toward cursor when following, else direction of travel
      let tx = 0;
      let ty = 0;
      if (mode === 'follow') {
        const dx = pointer.x - (pos.x + SPRITE_W / 2);
        const dy = pointer.y - (pos.y + SPRITE_H * 0.4);
        const d = Math.hypot(dx, dy) || 1;
        tx = dx / d;
        ty = dy / d;
      } else {
        tx = clamp(vel.x / 90, -1, 1);
        ty = clamp(vel.y / 90, -1, 1);
      }
      lookX += (tx - lookX) * (1 - Math.exp(-9 * dt));
      lookY += (ty - lookY) * (1 - Math.exp(-9 * dt));

      // Blink
      if (now >= nextBlinkAt) {
        blinkUntil = now + 140;
        nextBlinkAt = now + 2200 + Math.random() * 2800;
      }
      const blinkScale = now < blinkUntil ? 0.08 : 1;

      if (actorRef.current) {
        actorRef.current.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`;
      }

      if (spriteWrapRef.current) {
        spriteWrapRef.current.style.transform = `translateY(${(hoverBob - boostY).toFixed(
          1
        )}px) rotate(${(bankTilt * facingScaleX).toFixed(2)}deg) scaleX(${facingScaleX.toFixed(3)})`;
      }

      if (rotorRef.current) {
        rotorRef.current.setAttribute('transform', `translate(60, 6) scale(${bladeScaleX.toFixed(3)}, 1)`);
      }
      if (rotorBlurRef.current) {
        rotorBlurRef.current.setAttribute(
          'opacity',
          (0.26 + Math.abs(Math.sin(bladePhase * 2)) * 0.2).toFixed(2)
        );
      }

      // Arms: relaxed sway when hovering, thrust outward in flight, flung up on boost
      const armBase = 10 + Math.sin(hoverPhase * 1.3) * 6 + speedRatio * 22 + (boostTimer > 0 ? 30 : 0);
      if (armLRef.current) armLRef.current.setAttribute('transform', `rotate(${armBase.toFixed(1)} 42 90)`);
      if (armRRef.current) armRRef.current.setAttribute('transform', `rotate(${(-armBase).toFixed(1)} 78 90)`);

      // Legs dangle and kick
      const kick = Math.sin(hoverPhase * 1.8) * (5 + speedRatio * 6);
      const trail = clamp(-vel.x / FOLLOW_SPEED, -1, 1) * 10 * facingScaleX;
      if (legLRef.current) legLRef.current.setAttribute('transform', `rotate(${(kick + trail).toFixed(1)} 50 117)`);
      if (legRRef.current) legRRef.current.setAttribute('transform', `rotate(${(-kick + trail).toFixed(1)} 70 117)`);

      // Tail wag
      if (tailRef.current) {
        tailRef.current.setAttribute(
          'transform',
          `rotate(${(Math.sin(hoverPhase * 3.1) * 16).toFixed(1)} 78 113)`
        );
      }

      // Helmet ear-flaps flutter
      const flutter = Math.sin(flapPhase) * (3 + speedRatio * 9);
      if (earLRef.current) earLRef.current.setAttribute('transform', `rotate(${flutter.toFixed(1)} 30 50)`);
      if (earRRef.current) earRRef.current.setAttribute('transform', `rotate(${(-flutter).toFixed(1)} 90 50)`);

      // Eyes & pupils
      if (eyesRef.current) {
        eyesRef.current.setAttribute('transform', `translate(0 46) scale(1 ${blinkScale}) translate(0 -46)`);
      }
      if (pupilsRef.current) {
        pupilsRef.current.setAttribute(
          'transform',
          `translate(${(lookX * facingScaleX * 3).toFixed(2)} ${(lookY * 2.6).toFixed(2)})`
        );
      }

      // Mouth opens when flying fast or boosting
      if (mouthOpenRef.current) {
        const open = boostTimer > 0 ? 1 : clamp((speedRatio - 0.55) * 2.2, 0, 1);
        mouthOpenRef.current.setAttribute('opacity', open.toFixed(2));
      }

      // Body breathing
      if (bodyRef.current) {
        bodyRef.current.setAttribute(
          'transform',
          `translate(0 ${(Math.sin(hoverPhase * 1.1) * 0.8).toFixed(2)})`
        );
      }

      if (shadowRef.current) {
        const altScale = clamp(0.85 - (boostY - hoverBob) / 160, 0.45, 0.95);
        const altOp = clamp(0.42 - (boostY - hoverBob) / 150, 0.15, 0.5);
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

  const LINE = '#22303f';

  return (
    <div
      ref={actorRef}
      aria-hidden="true"
      style={{ width: SPRITE_W, height: SPRITE_H, willChange: 'transform' }}
      className="fixed top-0 left-0 pointer-events-none z-20 select-none"
    >
      <div
        ref={shadowRef}
        style={{ transform: 'translateX(-50%)' }}
        className="absolute -bottom-2 left-1/2 w-14 h-2.5 rounded-full bg-black/20 dark:bg-black/45 blur-[3px]"
      />

      <div
        ref={spriteWrapRef}
        style={{ transformOrigin: '50% 45%', willChange: 'transform' }}
        className="relative w-full h-full drop-shadow-[0_5px_8px_rgba(0,0,0,0.22)]"
      >
        <svg viewBox="0 0 120 140" className="w-full h-full overflow-visible">
          <defs>
            <radialGradient id="dora-head" cx="40%" cy="30%" r="80%">
              <stop offset="0%" stopColor="#3db5f4" />
              <stop offset="100%" stopColor="#0a78c2" />
            </radialGradient>
            <radialGradient id="dora-face" cx="45%" cy="35%" r="75%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#e9eef3" />
            </radialGradient>
            <linearGradient id="dora-helmet" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e9a14a" />
              <stop offset="100%" stopColor="#b86f2b" />
            </linearGradient>
            <linearGradient id="dora-jacket" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5fae72" />
              <stop offset="100%" stopColor="#3d8556" />
            </linearGradient>
            <linearGradient id="dora-lens" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7be0cf" />
              <stop offset="100%" stopColor="#2c9b8a" />
            </linearGradient>
            <radialGradient id="dora-nose" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#ff8a80" />
              <stop offset="100%" stopColor="#d6212b" />
            </radialGradient>
            <radialGradient id="dora-bell" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#fff2a6" />
              <stop offset="100%" stopColor="#e0a912" />
            </radialGradient>
            <radialGradient id="dora-eye" cx="50%" cy="40%" r="70%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#f1f4f7" />
            </radialGradient>
          </defs>

          {/* Bamboo-copter blur disc */}
          <ellipse ref={rotorBlurRef} cx="60" cy="6" rx="30" ry="5" fill="#fde68a" opacity="0.35" />

          {/* Tail (behind body) */}
          <g ref={tailRef}>
            <circle cx="86" cy="116" r="5.2" fill="url(#dora-nose)" stroke={LINE} strokeWidth="1.3" />
          </g>

          {/* Legs */}
          <g ref={legLRef}>
            <rect x="44" y="114" width="12" height="11" rx="5" fill="#2468b0" stroke={LINE} strokeWidth="1.3" />
            <ellipse cx="50" cy="128" rx="10.5" ry="5.6" fill="#d7dde3" stroke={LINE} strokeWidth="1.4" />
            <path d="M42 126 Q50 122 58 126" fill="none" stroke="#9aa5b1" strokeWidth="1.2" strokeLinecap="round" />
          </g>
          <g ref={legRRef}>
            <rect x="64" y="114" width="12" height="11" rx="5" fill="#2468b0" stroke={LINE} strokeWidth="1.3" />
            <ellipse cx="70" cy="128" rx="10.5" ry="5.6" fill="#d7dde3" stroke={LINE} strokeWidth="1.4" />
            <path d="M62 126 Q70 122 78 126" fill="none" stroke="#9aa5b1" strokeWidth="1.2" strokeLinecap="round" />
          </g>

          {/* Torso + jacket + belly + collar */}
          <g ref={bodyRef}>
            <path
              d="M40 88 C33 104 38 120 60 121 C82 120 87 104 80 88 Z"
              fill="url(#dora-jacket)"
              stroke={LINE}
              strokeWidth="1.5"
            />
            <ellipse cx="60" cy="104" rx="15.5" ry="14" fill="#ffffff" stroke={LINE} strokeWidth="1.3" />
            <path d="M48.5 106 Q60 122 71.5 106 Z" fill="#f7f9fb" stroke={LINE} strokeWidth="1.3" />
            {/* jacket straps */}
            <path d="M46 90 L47 118" stroke="#d94a4a" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
            <path d="M74 90 L73 118" stroke="#d94a4a" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
            {/* collar */}
            <path
              d="M41 85 Q60 94 79 85 L79 90.5 Q60 99.5 41 90.5 Z"
              fill="#e03b3b"
              stroke={LINE}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <circle cx="60" cy="97.5" r="4.7" fill="url(#dora-bell)" stroke={LINE} strokeWidth="1.3" />
            <path d="M55.8 97.2 H64.2" stroke={LINE} strokeWidth="1" />
            <circle cx="60" cy="99.4" r="0.9" fill={LINE} />
          </g>

          {/* Arms with jacket sleeves, shoulder pads and round white hands */}
          <g ref={armLRef}>
            <path
              d="M43 89 C32 88 24 94 24 102 C25 107 31 108.5 36 104.5 C41 100.5 44 96 44 92 Z"
              fill="url(#dora-jacket)"
              stroke={LINE}
              strokeWidth="1.4"
            />
            <ellipse cx="38" cy="90" rx="7" ry="5.4" fill="#f2c94c" stroke={LINE} strokeWidth="1.2" transform="rotate(-20 38 90)" />
            <circle cx="24" cy="107.5" r="7.2" fill="#ffffff" stroke={LINE} strokeWidth="1.4" />
          </g>
          <g ref={armRRef}>
            <path
              d="M77 89 C88 88 96 94 96 102 C95 107 89 108.5 84 104.5 C79 100.5 76 96 76 92 Z"
              fill="url(#dora-jacket)"
              stroke={LINE}
              strokeWidth="1.4"
            />
            <ellipse cx="82" cy="90" rx="7" ry="5.4" fill="#f2c94c" stroke={LINE} strokeWidth="1.2" transform="rotate(20 82 90)" />
            <circle cx="96" cy="107.5" r="7.2" fill="#ffffff" stroke={LINE} strokeWidth="1.4" />
          </g>

          {/* Head */}
          <circle cx="60" cy="52" r="34" fill="url(#dora-head)" stroke={LINE} strokeWidth="1.6" />
          <ellipse cx="60" cy="59" rx="27.5" ry="25.5" fill="url(#dora-face)" stroke={LINE} strokeWidth="1.4" />

          {/* Helmet ear flaps */}
          <g ref={earLRef}>
            <path
              d="M32 46 C21 46 17 62 24 76 C31 76 35 66 35 52 Z"
              fill="url(#dora-helmet)"
              stroke="#5a3414"
              strokeWidth="1.4"
            />
            <path d="M28 54 C26 62 27 68 30 72" fill="none" stroke="#8a4b1e" strokeWidth="1.2" strokeLinecap="round" />
          </g>
          <g ref={earRRef}>
            <path
              d="M88 46 C99 46 103 62 96 76 C89 76 85 66 85 52 Z"
              fill="url(#dora-helmet)"
              stroke="#5a3414"
              strokeWidth="1.4"
            />
            <path d="M92 54 C94 62 93 68 90 72" fill="none" stroke="#8a4b1e" strokeWidth="1.2" strokeLinecap="round" />
          </g>

          {/* Helmet dome */}
          <path
            d="M27 56 C22 30 38 15 60 15 C82 15 98 30 93 56 C90 44 78 36 60 36 C42 36 30 44 27 56 Z"
            fill="url(#dora-helmet)"
            stroke="#5a3414"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M34 30 C40 22 50 19 58 19" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2.2" strokeLinecap="round" />

          {/* Goggle strap + lenses */}
          <path d="M30 33 C42 25 78 25 90 33" fill="none" stroke="#2e8f80" strokeWidth="5" strokeLinecap="round" />
          <path d="M30 33 C42 25 78 25 90 33" fill="none" stroke="#1d5f56" strokeWidth="1.1" strokeLinecap="round" />
          <g transform="rotate(-10 47 24)">
            <ellipse cx="47" cy="24" rx="12" ry="8.4" fill="#e2b23a" stroke="#6a4a0e" strokeWidth="1.3" />
            <ellipse cx="47" cy="24" rx="9.6" ry="6.4" fill="url(#dora-lens)" stroke="#1d5f56" strokeWidth="0.9" />
            <ellipse cx="43.5" cy="21.8" rx="3.4" ry="1.7" fill="#ffffff" opacity="0.65" />
          </g>
          <g transform="rotate(10 73 24)">
            <ellipse cx="73" cy="24" rx="12" ry="8.4" fill="#e2b23a" stroke="#6a4a0e" strokeWidth="1.3" />
            <ellipse cx="73" cy="24" rx="9.6" ry="6.4" fill="url(#dora-lens)" stroke="#1d5f56" strokeWidth="0.9" />
            <ellipse cx="69.5" cy="21.8" rx="3.4" ry="1.7" fill="#ffffff" opacity="0.65" />
          </g>

          {/* Eyes */}
          <g ref={eyesRef}>
            <ellipse cx="51" cy="46" rx="9.3" ry="10" fill="url(#dora-eye)" stroke={LINE} strokeWidth="1.5" />
            <ellipse cx="69" cy="46" rx="9.3" ry="10" fill="url(#dora-eye)" stroke={LINE} strokeWidth="1.5" />
            <g ref={pupilsRef}>
              <ellipse cx="55.2" cy="47.5" rx="2.5" ry="3.1" fill={LINE} />
              <ellipse cx="64.8" cy="47.5" rx="2.5" ry="3.1" fill={LINE} />
              <circle cx="55.9" cy="46.2" r="0.9" fill="#ffffff" />
              <circle cx="65.5" cy="46.2" r="0.9" fill="#ffffff" />
            </g>
          </g>

          {/* Nose + philtrum */}
          <line x1="60" y1="60" x2="60" y2="73" stroke={LINE} strokeWidth="1.3" />
          <circle cx="60" cy="56" r="4.6" fill="url(#dora-nose)" stroke={LINE} strokeWidth="1.3" />
          <circle cx="58.4" cy="54.4" r="1.4" fill="#ffffff" opacity="0.9" />

          {/* Mouth (open version fades in when flying fast / boosting) */}
          <g ref={mouthOpenRef} opacity="0">
            <path d="M37 69 Q60 73 83 69 Q60 93 37 69 Z" fill="#8b1d2c" stroke={LINE} strokeWidth="1.3" strokeLinejoin="round" />
            <ellipse cx="60" cy="79.5" rx="8" ry="3.4" fill="#f26b7a" />
          </g>
          <path d="M36 68 Q60 90 84 68" fill="none" stroke={LINE} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M34.5 66 Q35 69.5 38.5 70" fill="none" stroke={LINE} strokeWidth="1.1" strokeLinecap="round" />
          <path d="M85.5 66 Q85 69.5 81.5 70" fill="none" stroke={LINE} strokeWidth="1.1" strokeLinecap="round" />

          {/* Whiskers */}
          <g stroke={LINE} strokeWidth="1.1" strokeLinecap="round">
            <line x1="45" y1="57" x2="33.5" y2="53" />
            <line x1="44" y1="62" x2="32" y2="62" />
            <line x1="45" y1="67" x2="33.5" y2="71" />
            <line x1="75" y1="57" x2="86.5" y2="53" />
            <line x1="76" y1="62" x2="88" y2="62" />
            <line x1="75" y1="67" x2="86.5" y2="71" />
          </g>

          {/* Bamboo-copter stem + spinning blade */}
          <rect x="58.4" y="6" width="3.2" height="10" rx="1.4" fill="#f2b230" stroke={LINE} strokeWidth="1.1" />
          <ellipse cx="60" cy="16" rx="5" ry="2" fill="#f7c948" stroke={LINE} strokeWidth="1.1" />
          <g ref={rotorRef} transform="translate(60, 6) scale(1, 1)">
            <rect x="-27" y="-2.3" width="54" height="4.6" rx="2.3" fill="#f6dc6a" stroke={LINE} strokeWidth="1.2" />
            <rect x="-27" y="-2.3" width="54" height="1.8" rx="0.9" fill="#ffffff" opacity="0.45" />
            <circle cx="0" cy="0" r="2.7" fill="#fff3b0" stroke={LINE} strokeWidth="1.1" />
          </g>
        </svg>
      </div>
    </div>
  );
};
