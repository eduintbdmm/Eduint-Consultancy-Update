'use client';

import { useEffect, useRef } from 'react';

/* ============================================
   BIRD CURSOR — Colorful Tropical Bird
   ============================================
   Canvas-rendered bird that chases the pointer.
   Inspired by a vibrant tropical bird with
   orange/yellow crest, green-cyan-blue feathers,
   flapping wings, and sparkle trail.
   ============================================ */

function angleLerp(a: number, b: number, t: number) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

interface Sparkle {
  x: number; y: number;
  r: number;
  vx: number; vy: number;
  life: number; decay: number;
  hue: number;
}

export default function BirdCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const mql = window.matchMedia('(pointer: fine)');
    if (!mql.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const maybeCtx = canvas.getContext('2d');
    if (!maybeCtx) return;
    const ctx: CanvasRenderingContext2D = maybeCtx;

    document.documentElement.classList.add('bird-cursor-active');

    let W = 0, H = 0;
    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W;
      canvas.height = H;
    };
    resize();
    window.addEventListener('resize', resize);

    const mouse = { x: W / 2, y: H / 2 };
    const bird  = { x: W / 2, y: H / 2 };
    const vel   = { x: 0, y: 0 };
    let angle = 0, targetAngle = 0, speed = 0;
    let mouseIn = false;
    let hasMoved = false;
    let opacity = 0;
    let hovering = false;
    let excited = 0;
    let pecking = false;
    let peckT = 0;
    let prevMX = mouse.x, prevMY = mouse.y;
    let frame = 0;
    let facingLeft = false;

    const sparkles: Sparkle[] = [];
    const MAX_S = 60;

    function spawnSparkle(sx: number, sy: number) {
      if (sparkles.length >= MAX_S) return;
      sparkles.push({
        x: sx + (Math.random() - 0.5) * 16,
        y: sy + (Math.random() - 0.5) * 16,
        r: 1 + Math.random() * 2.5,
        vx: (Math.random() - 0.5) * 1.2,
        vy: -0.4 - Math.random() * 1.0,
        life: 1,
        decay: 0.015 + Math.random() * 0.01,
        hue: [40, 160, 190, 280, 320][Math.floor(Math.random() * 5)],
      });
    }

    // --- Listeners ---
    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX; mouse.y = e.clientY;
      mouseIn = true;
      if (!hasMoved) { hasMoved = true; bird.x = mouse.x; bird.y = mouse.y; }
    };
    const onLeave = () => { mouseIn = false; };
    const onEnter = () => { mouseIn = true; };
    const onOver = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t?.closest?.('a, button, [role="button"], .glow-btn, .glow-btn-outline, input[type="submit"]')) {
        hovering = true; excited = 45;
      } else { hovering = false; }
    };
    const onDown = () => { pecking = true; peckT = 16; };

    document.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);
    document.addEventListener('mouseover', onOver, { passive: true });
    document.addEventListener('mousedown', onDown);

    // ============================
    //  DRAW BIRD
    // ============================
    function drawBird(cx: number, cy: number, spd: number, t: number) {
      ctx.save();
      ctx.translate(cx, cy);

      // Flip horizontally if going left
      if (facingLeft) ctx.scale(-1, 1);

      // Idle bob
      const bob = Math.sin(t * 0.035) * 2.5;
      ctx.translate(0, bob * 0.4);

      // Wing flap
      let flapSpeed = 6 + spd * 0.3;
      let flapAmp = 0.15 + Math.min(spd * 0.008, 0.4);
      if (excited > 0 || hovering) { flapSpeed = 14; flapAmp = 0.55; }
      const flapAngle = Math.sin(t * flapSpeed * 0.07) * flapAmp;

      // Peck
      let peckDip = 0;
      if (pecking && peckT > 0) {
        peckDip = Math.sin((16 - peckT) / 16 * Math.PI) * 6;
      }

      const glowMul = excited > 0 ? 1.4 + Math.sin(t * 0.18) * 0.4 : 1;

      // ==== GLOW ====
      ctx.beginPath();
      ctx.ellipse(0, 0, 42, 38, 0, 0, Math.PI * 2);
      const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, 42);
      glow.addColorStop(0, 'rgba(255,180,50,0)');
      glow.addColorStop(1, `rgba(255,180,50,${0.06 * glowMul})`);
      ctx.fillStyle = glow;
      ctx.fill();

      // ==== TAIL FEATHERS ====
      for (let i = 0; i < 5; i++) {
        const spread = (i - 2) * 0.15;
        const tailLen = 28 + i * 2;
        const sway = Math.sin(t * 0.04 + i * 0.5) * 3;
        ctx.save();
        ctx.translate(-14, 2);
        ctx.rotate(spread + Math.sin(t * 0.03) * 0.05);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-tailLen * 0.6, sway - 2 + i, -tailLen, sway + i * 1.5);
        ctx.quadraticCurveTo(-tailLen * 0.6, sway + 3 + i, 0, 2);
        ctx.closePath();

        const tGrad = ctx.createLinearGradient(0, 0, -tailLen, 0);
        const blues = ['#2563eb', '#1d4ed8', '#3b82f6', '#1e40af', '#2563eb'];
        tGrad.addColorStop(0, '#0ea5e9');
        tGrad.addColorStop(0.4, blues[i]);
        tGrad.addColorStop(1, '#6d28d9');
        ctx.fillStyle = tGrad;
        ctx.fill();

        // Feather line
        ctx.beginPath();
        ctx.moveTo(0, 1);
        ctx.quadraticCurveTo(-tailLen * 0.5, sway + 1 + i * 0.5, -tailLen * 0.9, sway + i);
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 0.5;
        ctx.stroke();
        ctx.restore();
      }

      // ==== BODY ====
      ctx.beginPath();
      ctx.ellipse(0, 0, 20, 17, 0, 0, Math.PI * 2);
      const bodyGrad = ctx.createLinearGradient(0, -17, 0, 17);
      bodyGrad.addColorStop(0, '#f59e0b');     // orange-yellow top
      bodyGrad.addColorStop(0.2, '#f97316');    // orange
      bodyGrad.addColorStop(0.4, '#22c55e');    // green
      bodyGrad.addColorStop(0.6, '#06b6d4');    // cyan
      bodyGrad.addColorStop(0.8, '#0ea5e9');    // sky blue
      bodyGrad.addColorStop(1, '#2563eb');      // blue
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      // Body outline
      ctx.strokeStyle = 'rgba(0,0,0,0.1)';
      ctx.lineWidth = 0.6;
      ctx.stroke();

      // Feather scale pattern
      ctx.globalAlpha = 0.15;
      for (let fy = -12; fy < 14; fy += 5) {
        for (let fx = -14; fx < 14; fx += 6) {
          const dist = Math.sqrt(fx * fx / 400 + fy * fy / 289);
          if (dist > 0.85) continue;
          ctx.beginPath();
          ctx.arc(fx + (fy % 10 === 0 ? 3 : 0), fy, 3.2, 0.3, Math.PI - 0.3, false);
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      // Belly shine
      ctx.beginPath();
      ctx.ellipse(3, 6, 12, 8, -0.1, 0, Math.PI * 2);
      const bellyGrad = ctx.createRadialGradient(3, 6, 0, 3, 6, 12);
      bellyGrad.addColorStop(0, 'rgba(255,255,255,0.2)');
      bellyGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = bellyGrad;
      ctx.fill();

      // Iridescent band
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 3, 0, 0, Math.PI * 2);
      const bandGrad = ctx.createLinearGradient(-18, 0, 18, 0);
      bandGrad.addColorStop(0, 'rgba(6,182,212,0)');
      bandGrad.addColorStop(0.3, 'rgba(6,182,212,0.35)');
      bandGrad.addColorStop(0.5, 'rgba(16,185,129,0.4)');
      bandGrad.addColorStop(0.7, 'rgba(14,165,233,0.35)');
      bandGrad.addColorStop(1, 'rgba(14,165,233,0)');
      ctx.fillStyle = bandGrad;
      ctx.fill();

      // ==== WING (back, behind body — drawn first pass above) ====
      // ==== WING (front, flapping) ====
      ctx.save();
      ctx.translate(-4, -4);
      ctx.rotate(flapAngle);

      // Wing shape
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-8, -14, -22, -18, -28, -10);
      ctx.bezierCurveTo(-24, -4, -12, 4, 0, 2);
      ctx.closePath();
      const wingGrad = ctx.createLinearGradient(0, 0, -28, -14);
      wingGrad.addColorStop(0, '#0ea5e9');
      wingGrad.addColorStop(0.4, '#06b6d4');
      wingGrad.addColorStop(0.7, '#0891b2');
      wingGrad.addColorStop(1, '#2563eb');
      ctx.fillStyle = wingGrad;
      ctx.fill();

      // Wing feather lines
      ctx.globalAlpha = 0.15;
      for (let wl = 0; wl < 5; wl++) {
        ctx.beginPath();
        ctx.moveTo(-2 - wl * 4, 0 - wl * 2);
        ctx.lineTo(-10 - wl * 4, -8 - wl * 2);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 0.4;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Wing highlight
      ctx.beginPath();
      ctx.ellipse(-10, -8, 10, 4, -0.3, 0, Math.PI * 2);
      const whGrad = ctx.createRadialGradient(-10, -8, 0, -10, -8, 10);
      whGrad.addColorStop(0, 'rgba(255,255,255,0.15)');
      whGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = whGrad;
      ctx.fill();

      ctx.restore(); // wing

      // ==== HEAD ====
      const headX = 14;
      const headY = -10 + peckDip * 0.3;

      ctx.beginPath();
      ctx.arc(headX, headY, 11, 0, Math.PI * 2);
      const headGrad = ctx.createRadialGradient(headX - 2, headY - 3, 0, headX, headY, 11);
      headGrad.addColorStop(0, '#fbbf24');   // bright gold
      headGrad.addColorStop(0.4, '#f59e0b'); // amber
      headGrad.addColorStop(0.8, '#ea580c'); // orange-red
      headGrad.addColorStop(1, '#dc2626');   // red tint at edges
      ctx.fillStyle = headGrad;
      ctx.fill();

      // Head feather texture
      ctx.globalAlpha = 0.1;
      for (let hi = 0; hi < 6; hi++) {
        const ha = (hi / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(headX + Math.cos(ha) * 6, headY + Math.sin(ha) * 6, 2.5, 0, Math.PI, false);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 0.4;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // ==== CREST (tuft of feathers on top) ====
      const crestSway = Math.sin(t * 0.06) * 0.1;
      for (let c = 0; c < 5; c++) {
        const cAngle = -1.2 + c * 0.3 + crestSway;
        const cLen = 10 + c * 1.5;
        ctx.save();
        ctx.translate(headX, headY - 9);
        ctx.rotate(cAngle);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(1, -cLen * 0.6, 0.5, -cLen);
        ctx.quadraticCurveTo(-0.5, -cLen * 0.6, 0, 0);
        ctx.closePath();

        const cGrad = ctx.createLinearGradient(0, 0, 0, -cLen);
        cGrad.addColorStop(0, '#f97316');
        cGrad.addColorStop(0.5, '#fbbf24');
        cGrad.addColorStop(1, '#fde047');
        ctx.fillStyle = cGrad;
        ctx.fill();
        ctx.restore();
      }

      // ==== BEAK ====
      const beakX = headX + 9;
      const beakY = headY + 2 + peckDip;

      if (pecking && peckT > 0) {
        // Open beak — two halves
        const openAmt = Math.sin((16 - peckT) / 16 * Math.PI) * 4;
        // Upper beak
        ctx.beginPath();
        ctx.moveTo(beakX, beakY - 1);
        ctx.lineTo(beakX + 10, beakY - openAmt);
        ctx.lineTo(beakX, beakY + 1);
        ctx.closePath();
        ctx.fillStyle = '#f97316';
        ctx.fill();
        // Lower beak
        ctx.beginPath();
        ctx.moveTo(beakX, beakY + 1);
        ctx.lineTo(beakX + 8, beakY + openAmt + 1);
        ctx.lineTo(beakX, beakY + 3);
        ctx.closePath();
        ctx.fillStyle = '#ea580c';
        ctx.fill();
      } else {
        // Closed beak
        ctx.beginPath();
        ctx.moveTo(beakX, beakY - 1);
        ctx.lineTo(beakX + 10, beakY + 1);
        ctx.lineTo(beakX, beakY + 3);
        ctx.closePath();
        const beakGrad = ctx.createLinearGradient(beakX, beakY - 1, beakX, beakY + 3);
        beakGrad.addColorStop(0, '#fbbf24');
        beakGrad.addColorStop(1, '#f97316');
        ctx.fillStyle = beakGrad;
        ctx.fill();
      }

      // ==== EYE ====
      const eyeX = headX + 4;
      const eyeY = headY - 2;
      const eyeR = excited > 0 ? 5 : 4;

      // Eye white
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.15)';
      ctx.lineWidth = 0.5;
      ctx.stroke();

      // Iris
      const irisR = eyeR * 0.6;
      ctx.beginPath();
      ctx.arc(eyeX + 0.8, eyeY + 0.3, irisR, 0, Math.PI * 2);
      const irisGrad = ctx.createRadialGradient(eyeX + 0.8, eyeY + 0.3, 0, eyeX + 0.8, eyeY + 0.3, irisR);
      irisGrad.addColorStop(0, '#451a03');
      irisGrad.addColorStop(0.7, '#1c1917');
      irisGrad.addColorStop(1, '#0c0a09');
      ctx.fillStyle = irisGrad;
      ctx.fill();

      // Pupil
      ctx.beginPath();
      ctx.arc(eyeX + 1, eyeY + 0.2, irisR * 0.45, 0, Math.PI * 2);
      ctx.fillStyle = '#000';
      ctx.fill();

      // Eye sparkle
      ctx.beginPath();
      ctx.arc(eyeX + 2.2, eyeY - 1.5, 1.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(eyeX - 0.5, eyeY + 1.2, 0.7, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fill();

      // ==== FEET (small, dangling) ====
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.2;
      ctx.lineCap = 'round';
      // Left foot
      ctx.beginPath();
      ctx.moveTo(-2, 15);
      ctx.lineTo(-3, 22 + bob * 0.2);
      ctx.moveTo(-3, 22 + bob * 0.2);
      ctx.lineTo(-6, 24 + bob * 0.2);
      ctx.moveTo(-3, 22 + bob * 0.2);
      ctx.lineTo(-1, 24 + bob * 0.2);
      ctx.stroke();
      // Right foot
      ctx.beginPath();
      ctx.moveTo(6, 15);
      ctx.lineTo(7, 22 + bob * 0.2);
      ctx.moveTo(7, 22 + bob * 0.2);
      ctx.lineTo(4, 24 + bob * 0.2);
      ctx.moveTo(7, 22 + bob * 0.2);
      ctx.lineTo(10, 24 + bob * 0.2);
      ctx.stroke();

      // ==== TOP SHINE ====
      ctx.beginPath();
      ctx.ellipse(0, -14, 14, 5, -0.1, 0, Math.PI * 2);
      const shineGrad = ctx.createLinearGradient(0, -18, 0, -10);
      shineGrad.addColorStop(0, 'rgba(255,255,255,0.12)');
      shineGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = shineGrad;
      ctx.fill();

      ctx.restore();
    }

    // ============================
    //  DRAW SPARKLES
    // ============================
    function drawSparkles() {
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const s = sparkles[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy *= 0.99;
        s.life -= s.decay;
        if (s.life <= 0) { sparkles.splice(i, 1); continue; }

        const alpha = s.life * 0.6;
        // Glowing dot
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${s.hue},90%,70%,${alpha})`;
        ctx.fill();

        // Outer glow
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r + 3, 0, Math.PI * 2);
        const sg = ctx.createRadialGradient(s.x, s.y, s.r * 0.3, s.x, s.y, s.r + 3);
        sg.addColorStop(0, `hsla(${s.hue},90%,70%,${alpha * 0.3})`);
        sg.addColorStop(1, `hsla(${s.hue},90%,70%,0)`);
        ctx.fillStyle = sg;
        ctx.fill();

        // Star sparkle cross
        if (s.r > 2) {
          ctx.strokeStyle = `hsla(${s.hue},100%,85%,${alpha * 0.5})`;
          ctx.lineWidth = 0.4;
          const cr = s.r + 2;
          ctx.beginPath();
          ctx.moveTo(s.x - cr, s.y); ctx.lineTo(s.x + cr, s.y);
          ctx.moveTo(s.x, s.y - cr); ctx.lineTo(s.x, s.y + cr);
          ctx.stroke();
        }
      }
    }

    // ============================
    //  MAIN LOOP
    // ============================
    let animId = 0;

    function tick() {
      animId = requestAnimationFrame(tick);
      ctx.clearRect(0, 0, W, H);
      frame++;

      if (peckT > 0) peckT--;
      else pecking = false;
      if (excited > 0) excited--;

      if (!hasMoved) return;

      if (!mouseIn) opacity = Math.max(0, opacity - 0.025);
      else opacity = Math.min(1, opacity + 0.06);
      if (opacity < 0.01) return;

      // Chase: spring-damper
      const dx = mouse.x - bird.x;
      const dy = mouse.y - bird.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      speed = dist;

      const stiffness = hovering ? 0.14 : 0.08;
      const damping = 0.82;
      vel.x = vel.x * damping + dx * stiffness;
      vel.y = vel.y * damping + dy * stiffness;
      bird.x += vel.x;
      bird.y += vel.y;

      // Determine facing direction (left/right) instead of full rotation
      if (Math.abs(dx) > 2) {
        facingLeft = dx < 0;
      }

      // Slight tilt based on vertical movement
      if (dist > 1.5) targetAngle = Math.atan2(dy, dx);
      angle = angleLerp(angle, targetAngle, 0.08);

      // Sparkles when moving fast
      const mDx = mouse.x - prevMX;
      const mDy = mouse.y - prevMY;
      const mSpd = Math.sqrt(mDx * mDx + mDy * mDy);
      prevMX = mouse.x; prevMY = mouse.y;

      if (mSpd > 5 && frame % 2 === 0) {
        const tailDir = facingLeft ? 1 : -1;
        spawnSparkle(bird.x + tailDir * 20, bird.y + 2);
      }
      if (mSpd > 12 && frame % 2 === 0) {
        spawnSparkle(bird.x + (facingLeft ? 16 : -16), bird.y);
      }

      ctx.globalAlpha = opacity;
      drawSparkles();
      drawBird(bird.x, bird.y, speed, frame);
      ctx.globalAlpha = 1;
    }

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mousedown', onDown);
      document.documentElement.classList.remove('bird-cursor-active');
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 99999,
        pointerEvents: 'none',
      }}
    />
  );
}
