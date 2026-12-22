import React, { useEffect, useRef } from 'react';
import { useTheme } from '@mui/material/styles';
import { TOKENS } from '../../theme/liaTheme';

// Subtle pointer-reactive architectural vector grid canvas for the Hero backdrop
const HeroCanvas = () => {
  const canvasRef = useRef(null);
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = { x: -9999, y: -9999, active: false };
    const SPACING = 34;

    // Orthogonal signal packets gliding across the drafting grid
    const packets = Array.from({ length: 8 }, (_, i) => ({
      x: (i * 173) % 1200,
      y: (i * 97) % 700,
      horizontal: i % 2 === 0,
      speed: 0.55 + (i % 3) * 0.22,
      len: 36 + (i % 3) * 18,
    }));

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    resize();
    window.addEventListener('resize', resize);
    const host = canvas.parentElement;
    host?.addEventListener('pointermove', onPointerMove);
    host?.addEventListener('pointerleave', onPointerLeave);

    const dotBase = isDark ? 'rgba(242, 239, 233, 0.14)' : 'rgba(24, 23, 21, 0.12)';
    const lineBase = isDark ? 'rgba(242, 239, 233, 0.04)' : 'rgba(24, 23, 21, 0.04)';
    const accentRgba = isDark ? 'rgba(229, 115, 78, ' : 'rgba(200, 75, 43, ';

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Hairline grid lines
      ctx.strokeStyle = lineBase;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= width; x += SPACING) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = 0; y <= height; y += SPACING) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();

      // Grid intersection dots with pointer proximity deflection
      const cols = Math.ceil(width / SPACING) + 1;
      const rows = Math.ceil(height / SPACING) + 1;

      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const gx = c * SPACING;
          const gy = r * SPACING;
          let dx = 0;
          let dy = 0;
          let glow = 0;

          if (pointer.active && !prefersReduced) {
            const vx = gx - pointer.x;
            const vy = gy - pointer.y;
            const dist = Math.hypot(vx, vy);
            const radius = 150;
            if (dist < radius && dist > 0.01) {
              const force = (1 - dist / radius) * 5.5;
              dx = (vx / dist) * force;
              dy = (vy / dist) * force;
              glow = 1 - dist / radius;
            }
          }

          ctx.fillStyle = glow > 0.08 ? `${accentRgba}${0.22 + glow * 0.55})` : dotBase;
          ctx.beginPath();
          ctx.arc(gx + dx, gy + dy, glow > 0.1 ? 1.65 : 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Orthogonal ledger signal packets
      if (!prefersReduced) {
        packets.forEach((p) => {
          if (p.horizontal) {
            p.x += p.speed;
            if (p.x - p.len > width) {
              p.x = -p.len;
              p.y = Math.floor(Math.random() * Math.max(1, rows - 1)) * SPACING;
            }
            const snappedY = Math.round(p.y / SPACING) * SPACING + 0.5;
            const grad = ctx.createLinearGradient(p.x - p.len, snappedY, p.x, snappedY);
            grad.addColorStop(0, `${accentRgba}0)`);
            grad.addColorStop(1, `${accentRgba}0.48)`);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(p.x - p.len, snappedY);
            ctx.lineTo(p.x, snappedY);
            ctx.stroke();
          } else {
            p.y += p.speed;
            if (p.y - p.len > height) {
              p.y = -p.len;
              p.x = Math.floor(Math.random() * Math.max(1, cols - 1)) * SPACING;
            }
            const snappedX = Math.round(p.x / SPACING) * SPACING + 0.5;
            const grad = ctx.createLinearGradient(snappedX, p.y - p.len, snappedX, p.y);
            grad.addColorStop(0, `${accentRgba}0)`);
            grad.addColorStop(1, `${accentRgba}0.48)`);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(snappedX, p.y - p.len);
            ctx.lineTo(snappedX, p.y);
            ctx.stroke();
          }
        });
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      host?.removeEventListener('pointermove', onPointerMove);
      host?.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [isDark, t.accent]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  );
};

export default HeroCanvas;
