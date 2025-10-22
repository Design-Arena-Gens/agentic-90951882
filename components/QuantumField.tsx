"use client";

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

type QuantumFieldProps = {
  seed: number;
  intensity?: number; // 0..1
  className?: string;
};

function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function QuantumField({ seed, intensity = 0.6, className }: QuantumFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let width = (canvas.width = canvas.clientWidth);
    let height = (canvas.height = canvas.clientHeight);

    const rand = mulberry32(seed);

    const particles = new Array(120).fill(0).map(() => ({
      x: rand() * width,
      y: rand() * height,
      vx: (rand() - 0.5) * 0.6,
      vy: (rand() - 0.5) * 0.6,
      r: 0.6 + rand() * 1.8,
    }));

    function onResize() {
      width = canvas.width = canvas.clientWidth;
      height = canvas.height = canvas.clientHeight;
    }

    window.addEventListener('resize', onResize);

    function step() {
      ctx.clearRect(0, 0, width, height);

      // subtle gradient background
      const grad = ctx.createRadialGradient(width * 0.5, height * 0.5, 0, width * 0.5, height * 0.5, Math.max(width, height));
      grad.addColorStop(0, 'rgba(99,102,241,0.08)');
      grad.addColorStop(1, 'rgba(99,102,241,0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // field lines between nearby particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          const maxD2 = 140 * 140;
          if (d2 < maxD2) {
            const t = 1 - d2 / maxD2;
            ctx.strokeStyle = `rgba(99,102,241,${t * 0.25 * intensity})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // particles
      for (const p of particles) {
        ctx.fillStyle = 'rgba(236,72,153,0.75)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafRef.current = requestAnimationFrame(step);
    }

    step();

    return () => {
      window.removeEventListener('resize', onResize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [seed, intensity]);

  return (
    <div className={`absolute inset-0 pointer-events-none overflow-hidden ${className ?? ''}`}>
      <motion.canvas
        ref={canvasRef}
        className="w-full h-full opacity-70"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.7 }}
        transition={{ duration: 1.2 }}
      />
    </div>
  );
}
