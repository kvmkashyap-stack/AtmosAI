"use client";

import React, { useEffect, useRef } from "react";

/**
 * AtmosphereCanvas: Live interactive particle simulation visualizing clean air vs smog particulates.
 * Features flowing convective air streamlines and radiant cyan clean-air filtration waves.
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

    // Particle system: Clean Air (cyan/blue) & Smog Particulates (amber/grey)
    const particleCount = Math.min(width < 768 ? 45 : 90, 110);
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
        radius: Math.random() * 2.5 + 1.0,
        speedX: (Math.random() - 0.3) * 0.8,
        speedY: (Math.random() - 0.5) * 0.6,
        type: Math.random() > 0.3 ? "clean" : "smog",
        alpha: Math.random() * 0.6 + 0.2,
      });
    }

    let time = 0;

    const render = () => {
      time += 0.01;
      ctx.clearRect(0, 0, width, height);

      // Deep atmospheric gradient wash
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, "rgba(4, 8, 18, 0.95)");
      bgGrad.addColorStop(0.5, "rgba(7, 16, 34, 0.85)");
      bgGrad.addColorStop(1, "rgba(3, 7, 15, 0.98)");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Ambient convective air current wave
      ctx.beginPath();
      ctx.strokeStyle = "rgba(6, 182, 212, 0.07)";
      ctx.lineWidth = 1.5;
      for (let x = 0; x < width; x += 30) {
        const y = Math.sin(x * 0.003 + time) * 45 + Math.cos(x * 0.002 + time * 0.8) * 30 + height * 0.45;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Draw & update particles
      particles.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY;

        // Wrap around boundaries
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

        if (p.type === "clean") {
          ctx.fillStyle = `rgba(34, 211, 238, ${p.alpha})`; // Cyan clean air
          ctx.shadowColor = "rgba(6, 182, 212, 0.6)";
          ctx.shadowBlur = 8;
        } else {
          ctx.fillStyle = `rgba(217, 119, 6, ${p.alpha * 0.7})`; // Smog particulate
          ctx.shadowColor = "rgba(180, 83, 9, 0.3)";
          ctx.shadowBlur = 3;
        }
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      });

      // Link nearby clean particles with subtle cyan air streams
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 90 && particles[i].type === "clean" && particles[j].type === "clean") {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(6, 182, 212, ${(1 - dist / 90) * 0.15})`;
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
