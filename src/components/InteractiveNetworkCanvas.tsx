import React, { useEffect, useRef } from 'react';

interface Props {
  dark?: boolean;
}

interface NodePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  pulseOffset: number;
}

export const InteractiveNetworkCanvas: React.FC<Props> = ({ dark = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let nodes: NodePoint[] = [];

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
    };

    const createNodes = () => {
      const area = width * height;
      const count = Math.min(48, Math.max(18, Math.floor(area / 28000)));
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        radius: 2 + (i % 3) * 0.9,
        pulseOffset: Math.random() * Math.PI * 2,
      }));
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createNodes();
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        pointer.x >= 0 && pointer.x <= width && pointer.y >= 0 && pointer.y <= height;
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const drawFrame = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      const nodeColor = dark ? '249, 128, 167' : '244, 114, 182';
      const lineColor = dark ? '251, 207, 232' : '236, 72, 153';
      const maxLinkDist = 145;
      const pointerDist = 175;

      // Update positions
      if (!reducedMotion) {
        for (const n of nodes) {
          if (pointer.active) {
            const dx = pointer.x - n.x;
            const dy = pointer.y - n.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 35 && dist < pointerDist) {
              // Gentle magnetic pull toward cursor/touch
              const pull = (1 - dist / pointerDist) * 0.015;
              n.vx += (dx / dist) * pull;
              n.vy += (dy / dist) * pull;
            }
          }

          n.x += n.vx;
          n.y += n.vy;

          // Dampen velocity softly
          n.vx *= 0.992;
          n.vy *= 0.992;

          // Keep a subtle baseline drift
          const speed = Math.hypot(n.vx, n.vy);
          if (speed < 0.14) {
            n.vx += (Math.random() - 0.5) * 0.04;
            n.vy += (Math.random() - 0.5) * 0.04;
          } else if (speed > 0.95) {
            n.vx = (n.vx / speed) * 0.95;
            n.vy = (n.vy / speed) * 0.95;
          }

          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
          n.x = Math.max(0, Math.min(width, n.x));
          n.y = Math.max(0, Math.min(height, n.y));
        }
      }

      // Draw connecting lines between close nodes
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < maxLinkDist) {
            const alpha = (1 - dist / maxLinkDist) * (dark ? 0.24 : 0.18);
            ctx.strokeStyle = `rgba(${lineColor}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw interactive links from pointer/touch to nearby nodes
      if (pointer.active) {
        for (const n of nodes) {
          const dist = Math.hypot(pointer.x - n.x, pointer.y - n.y);
          if (dist < pointerDist) {
            const alpha = (1 - dist / pointerDist) * (dark ? 0.5 : 0.36);
            ctx.strokeStyle = `rgba(${nodeColor}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(pointer.x, pointer.y);
            ctx.lineTo(n.x, n.y);
            ctx.stroke();
          }
        }

        // Soft glowing cursor halo
        const glow = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 70);
        glow.addColorStop(0, `rgba(${nodeColor}, ${dark ? 0.22 : 0.14})`);
        glow.addColorStop(1, `rgba(${nodeColor}, 0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 70, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw pulsing nodes
      for (const n of nodes) {
        const pulse = Math.sin(time * 0.002 + n.pulseOffset) * 0.6;
        const r = Math.max(1.5, n.radius + pulse * 0.45);
        ctx.fillStyle = `rgba(${nodeColor}, ${dark ? 0.6 : 0.45})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        animationId = window.requestAnimationFrame(drawFrame);
      }
    };

    resize();
    animationId = window.requestAnimationFrame(drawFrame);

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [dark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
    />
  );
};
