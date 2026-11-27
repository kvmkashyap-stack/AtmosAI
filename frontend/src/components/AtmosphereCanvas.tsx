"use client";

import React, { useEffect, useRef } from "react";

/**
 * AtmosphereCanvas: Live interactive particle simulation visualizing clean air streams.
 * Responds smoothly to light/dark mode transitions.
 */
export default function AtmosphereCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const particleCount = Math.min(width < 768 ? 40 : 80, 95);
    const particles: Array<{
      x: number;
      y: number;
      radius: number;
      speedX: number;
      speedY: number;
      type: "clean" | "smog";
      alpha: number;
    }> = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2.2 + 0.8,
        speedX: (Math.random() - 0.3) * 0.7,
        speedY: (Math.random() - 0.5) * 0.5,
        type: Math.random() > 0.3 ? "clean" : "smog",
        alpha: Math.random() * 0.5 + 0.2,
      });
    }

    let time = 0;

    const render = () => {
      time += 0.008;
      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.classList.contains("dark");

      // Ambient background gradient wash
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      if (isDark) {
        bgGrad.addColorStop(0, "rgba(4, 8, 18, 0.96)");
        bgGrad.addColorStop(0.5, "rgba(7, 16, 34, 0.88)");
        bgGrad.addColorStop(1, "rgba(3, 7, 15, 0.98)");
      } else {
        bgGrad.addColorStop(0, "rgba(241, 245, 249, 0.95)");
        bgGrad.addColorStop(0.5, "rgba(238, 242, 255, 0.85)");
        bgGrad.addColorStop(1, "rgba(240, 249, 255, 0.95)");
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Convective air current wave
      ctx.beginPath();
      ctx.strokeStyle = isDark ? "rgba(6, 182, 212, 0.08)" : "rgba(8, 145, 178, 0.12)";
      ctx.lineWidth = 1.5;
      for (let x = 0; x < width; x += 30) {
        const y = Math.sin(x * 0.003 + time) * 40 + Math.cos(x * 0.002 + time * 0.8) * 25 + height * 0.45;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Particles
      particles.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

        if (p.type === "clean") {
          ctx.fillStyle = isDark
            ? `rgba(34, 211, 238, ${p.alpha})`
            : `rgba(8, 145, 178, ${p.alpha * 0.75})`;
          ctx.shadowColor = isDark ? "rgba(6, 182, 212, 0.5)" : "rgba(8, 145, 178, 0.25)";
          ctx.shadowBlur = 6;
        } else {
          ctx.fillStyle = isDark
            ? `rgba(217, 119, 6, ${p.alpha * 0.6})`
            : `rgba(180, 83, 9, ${p.alpha * 0.4})`;
          ctx.shadowBlur = 0;
        }
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Air stream links
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 85 && particles[i].type === "clean" && particles[j].type === "clean") {
            ctx.beginPath();
            ctx.strokeStyle = isDark
              ? `rgba(6, 182, 212, ${(1 - dist / 85) * 0.12})`
              : `rgba(8, 145, 178, ${(1 - dist / 85) * 0.15})`;
            ctx.lineWidth = 0.8;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none -z-10 w-full h-full"
      aria-hidden="true"
    />
  );
}
