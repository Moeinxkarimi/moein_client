import { useEffect, useRef } from 'react';
import { ASSETS } from '../data/catalog';

interface Particle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
  hue: number;
}

export function BackgroundEffects() {
  const layerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!layer || reduce) return;

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        layer.style.setProperty('--sy', String(window.scrollY));
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canvas || reduce) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const spriteCache = new Map<number, HTMLCanvasElement>();
    const getSprite = (hue: number) => {
      const bucket = Math.round(hue / 10) * 10;
      const cached = spriteCache.get(bucket);
      if (cached) return cached;
      const off = document.createElement('canvas');
      off.width = 48;
      off.height = 48;
      const g = off.getContext('2d');
      if (g) {
        const grad = g.createRadialGradient(24, 24, 0, 24, 24, 24);
        grad.addColorStop(0, `hsla(${bucket}, 92%, 78%, 1)`);
        grad.addColorStop(1, `hsla(${bucket}, 90%, 60%, 0)`);
        g.fillStyle = grad;
        g.fillRect(0, 0, 48, 48);
      }
      spriteCache.set(bucket, off);
      return off;
    };

    const count = window.innerWidth < 768 ? 18 : 38;
    const particles: Particle[] = [];
    const resetParticle = (p: Particle, initial: boolean): Particle => {
      p.x = Math.random() * width;
      p.y = initial ? Math.random() * height : height + 16;
      p.r = 0.7 + Math.random() * 2.1;
      p.vy = 0.16 + Math.random() * 0.48;
      p.vx = (Math.random() - 0.5) * 0.22;
      p.alpha = 0.16 + Math.random() * 0.45;
      p.phase = Math.random() * Math.PI * 2;
      p.hue = Math.random() > 0.28 ? 258 + Math.random() * 26 : 196 + Math.random() * 24;
      return p;
    };
    for (let i = 0; i < count; i++) {
      particles.push(resetParticle({} as Particle, true));
    }

    let animId = 0;
    let last = 0;
    const tick = (now: number) => {
      animId = requestAnimationFrame(tick);
      if (document.hidden || now - last < 33) return;
      const k = last ? Math.min(3, (now - last) / 16.7) : 1.5;
      last = now;

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';
      for (const p of particles) {
        p.phase += 0.012 * k;
        p.y -= p.vy * k;
        p.x += (p.vx + Math.sin(p.phase) * 0.14) * k;
        if (p.y < -20) resetParticle(p, false);
        const radius = p.r * 5;
        ctx.globalAlpha = p.alpha * (0.65 + 0.35 * Math.sin(p.phase * 2.6));
        ctx.drawImage(getSprite(p.hue), p.x - radius, p.y - radius, radius * 2, radius * 2);
      }
      ctx.globalAlpha = 1;
    };
    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        background:
          'radial-gradient(1100px 760px at 85% -10%, rgba(46, 16, 101, 0.72) 0%, transparent 62%), radial-gradient(960px 680px at 5% 32%, rgba(23, 37, 84, 0.65) 0%, transparent 60%), linear-gradient(180deg, #07041a 0%, #05030f 52%, #070418 100%)',
      }}
    >
      {/* Ambient lighting orbs */}
      <div className="nex-orb-1 absolute -top-36 -right-20 h-[480px] w-[480px] rounded-full bg-violet-700/45 blur-[110px]" />
      <div className="nex-orb-2 absolute top-[26%] -left-40 h-[440px] w-[440px] rounded-full bg-indigo-600/35 blur-[110px]" />
      <div className="nex-orb-3 absolute -bottom-28 right-[18%] h-[380px] w-[380px] rounded-full bg-purple-600/30 blur-[100px]" />
      <div className="absolute top-[54%] -right-14 h-[260px] w-[260px] rounded-full bg-cyan-500/15 blur-[90px]" />

      {/* Subtle perspective grid */}
      <div className="nex-grid-bg absolute inset-0 opacity-60" />

      {/* Uploaded dragon line-art & shaded dragons with screen blend */}
      <div
        className="absolute top-[9vh] -left-[10vw] w-[min(48vw,680px)] will-change-transform"
        style={{ transform: 'translate3d(0, calc(var(--sy, 0) * -0.045px), 0)' }}
      >
        <img
          src={ASSETS.dragonLine}
          alt=""
          className="dragon-blend nex-float-mirror w-full opacity-[0.16]"
        />
      </div>

      <div
        className="absolute top-[3vh] -right-[4vw] w-[min(32vw,460px)] will-change-transform"
        style={{ transform: 'translate3d(0, calc(var(--sy, 0) * -0.08px), 0)' }}
      >
        <img
          src={ASSETS.dragonShaded}
          alt=""
          className="dragon-blend nex-float-slow w-full opacity-[0.18]"
        />
      </div>

      <div
        className="absolute -bottom-[12vh] right-[8vw] w-[min(38vw,540px)] will-change-transform"
        style={{ transform: 'translate3d(0, calc(var(--sy, 0) * -0.03px), 0)' }}
      >
        <img
          src={ASSETS.dragonLineAlt}
          alt=""
          className="dragon-blend nex-float-slow w-full opacity-[0.12]"
        />
      </div>

      {/* Ember particles */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Soft vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, transparent 52%, rgba(3, 2, 10, 0.72) 100%)',
        }}
      />
    </div>
  );
}
