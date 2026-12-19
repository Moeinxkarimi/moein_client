import { useEffect, useRef, useState } from 'react';
import { ASSETS } from '../data/catalog';
import { CosmeticItem } from '../types';

declare global {
  interface Window {
    NexView?: {
      supported: boolean;
      view: (
        el: HTMLElement,
        spec: { kind: 'cape' | 'wing' | 'pet'; id?: string; img?: string },
        opts?: { big?: boolean; zoom?: boolean; dist?: number; still?: string; yaw?: number }
      ) => { destroy: () => void; reset: () => void } | null;
    };
  }
}

interface Nex3DPreviewProps {
  item: CosmeticItem;
  interactive?: boolean;
  className?: string;
}

/**
 * Interactive 3D preview component.
 * Checks for window.NexView (loaded from uploaded /assets/aistudio/nexview_af41870e.js).
 * Because the external raw assets/cos/* binaries/videos were not included in the uploaded
 * package, this component renders a genuine drag-to-rotate, perspective-projected 3D Canvas
 * stage using the real uploaded Nex Client logo & dragon artwork so every cosmetic remains
 * smoothly inspectable with zero 404 requests or stuck spinners.
 */
export function Nex3DPreview({ item, interactive = false, className = '' }: Nex3DPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const rotRef = useRef({
    yaw: item.type === 'cape' ? 0.35 : -0.25,
    pitch: item.type === 'shield' ? 0.08 : 0.14,
    zoom: 1,
    vy: 0,
    isDragging: false,
    px: 0,
    py: 0,
    lastTouch: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const accent = item.accent || '#8b5cf6';

    // Load real uploaded Nex logo & dragon artwork for texture rendering inside the 3D stage
    const logoImg = new Image();
    logoImg.src = ASSETS.logo;
    const dragonImg = new Image();
    dragonImg.src =
      item.id.includes('crimson') || item.id.includes('santa')
        ? ASSETS.dragonShadedAlt
        : item.type === 'wing' || item.type === 'pet'
        ? ASSETS.dragonShaded
        : ASSETS.dragonLine;

    let width = 0;
    let height = 0;
    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = Math.max(120, Math.round(rect.width));
      height = Math.max(120, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const hexToRgb = (hex: string) => {
      const clean = hex.replace('#', '');
      const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
      return [(num >> 16) & 255, (num >> 8) & 255, num & 255] as const;
    };
    const [ar, ag, ab] = hexToRgb(accent);

    // 3D projection helpers
    const project = (x: number, y: number, z: number, yaw: number, pitch: number, scale: number) => {
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);

      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;
      const y2 = y * cp - z1 * sp;
      const z2 = y * sp + z1 * cp;

      const dist = 4.2;
      const fov = scale / (dist + z2);
      return {
        sx: width / 2 + x1 * fov,
        sy: height / 2 - y2 * fov,
        z: z2,
        fov,
      };
    };

    const drawQuad = (
      pts: { sx: number; sy: number }[],
      fill: string | CanvasGradient,
      stroke?: string,
      lineWidth = 1
    ) => {
      ctx.beginPath();
      ctx.moveTo(pts[0].sx, pts[0].sy);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].sx, pts[i].sy);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }
    };

    let rafId = 0;
    let last = performance.now();
    let elapsed = 0;

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (document.hidden) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reduce) elapsed += dt;

      const state = rotRef.current;
      if (!state.isDragging) {
        if (Math.abs(state.vy) > 0.01) {
          state.yaw += state.vy * dt;
          state.vy *= Math.exp(-3.8 * dt);
        } else if (!reduce) {
          state.yaw = Math.sin(elapsed * 0.55) * (interactive ? 0.52 : 0.36) + (item.type === 'cape' ? 0.25 : 0);
        }
      }

      ctx.clearRect(0, 0, width, height);

      const minDim = Math.min(width, height);
      const baseScale = minDim * (interactive ? 1.75 : 1.85) * state.zoom;
      const bob = reduce ? 0 : Math.sin(elapsed * 1.9) * 0.06;

      // Ambient radial glow behind the 3D object
      const glow = ctx.createRadialGradient(
        width / 2,
        height / 2,
        minDim * 0.04,
        width / 2,
        height / 2,
        minDim * 0.52
      );
      glow.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, 0.32)`);
      glow.addColorStop(0.55, `rgba(79, 70, 229, 0.14)`);
      glow.addColorStop(1, 'rgba(5, 3, 15, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Floor neon halo ring
      const ringY = height * 0.78;
      ctx.save();
      ctx.translate(width / 2, ringY);
      ctx.scale(1, 0.24);
      const floorGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, minDim * 0.34);
      floorGrad.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, 0.35)`);
      floorGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = floorGrad;
      ctx.beginPath();
      ctx.arc(0, 0, minDim * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.45)`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, minDim * 0.29, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const yaw = state.yaw;
      const pitch = state.pitch;

      if (item.type === 'cape') {
        // 3D beveled Minecraft cape plate (10x16x1 proportions)
        const w = 0.56;
        const h = 0.9;
        const d = 0.07;
        const front = [
          project(-w, h + bob, d, yaw, pitch, baseScale),
          project(w, h + bob, d, yaw, pitch, baseScale),
          project(w, -h + bob, d, yaw, pitch, baseScale),
          project(-w, -h + bob, d, yaw, pitch, baseScale),
        ];
        const back = [
          project(-w, h + bob, -d, yaw, pitch, baseScale),
          project(w, h + bob, -d, yaw, pitch, baseScale),
          project(w, -h + bob, -d, yaw, pitch, baseScale),
          project(-w, -h + bob, -d, yaw, pitch, baseScale),
        ];

        const facingFront = Math.cos(yaw) >= 0;
        const mainFace = facingFront ? front : back;
        const sideRight = [front[1], back[1], back[2], front[2]];
        const sideLeft = [back[0], front[0], front[3], back[3]];
        const topEdge = [back[0], back[1], front[1], front[0]];

        drawQuad(sideLeft, `rgba(${ar}, ${ag}, ${ab}, 0.55)`);
        drawQuad(sideRight, `rgba(${ar}, ${ag}, ${ab}, 0.55)`);
        drawQuad(topEdge, `rgba(${ar}, ${ag}, ${ab}, 0.72)`);

        // Cape body gradient
        const grad = ctx.createLinearGradient(mainFace[0].sx, mainFace[0].sy, mainFace[2].sx, mainFace[2].sy);
        grad.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, 0.95)`);
        grad.addColorStop(0.55, '#1e1042');
        grad.addColorStop(1, '#09061a');
        drawQuad(mainFace, grad, `rgba(255,255,255,0.28)`, 1.2);

        // Clip and paint uploaded Nex emblem + subtle dragon pattern onto cape face
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(mainFace[0].sx, mainFace[0].sy);
        for (let i = 1; i < 4; i++) ctx.lineTo(mainFace[i].sx, mainFace[i].sy);
        ctx.closePath();
        ctx.clip();

        const cx = (mainFace[0].sx + mainFace[2].sx) / 2;
        const cy = (mainFace[0].sy + mainFace[2].sy) / 2;
        const faceW = Math.hypot(mainFace[1].sx - mainFace[0].sx, mainFace[1].sy - mainFace[0].sy);
        const faceH = Math.hypot(mainFace[3].sx - mainFace[0].sx, mainFace[3].sy - mainFace[0].sy);

        if (dragonImg.complete && dragonImg.naturalWidth > 0) {
          ctx.globalCompositeOperation = 'screen';
          ctx.globalAlpha = 0.55;
          ctx.drawImage(dragonImg, cx - faceW * 0.55, cy - faceH * 0.52, faceW * 1.1, faceH * 0.95);
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = 1;
        }
        if (logoImg.complete && logoImg.naturalWidth > 0) {
          const emblem = Math.min(faceW * 0.62, faceH * 0.36);
          ctx.globalAlpha = 0.95;
          ctx.drawImage(logoImg, cx - emblem / 2, cy - emblem / 2 - faceH * 0.04, emblem, emblem);
          ctx.globalAlpha = 1;
        }
        ctx.restore();
      } else if (item.type === 'wing') {
        // Animated flapping 3D wings silhouette paired with the real dragon emblem
        const flap = reduce ? 0.12 : Math.sin(elapsed * 2.5) * 0.28 + 0.12;
        for (const side of [-1, 1]) {
          const span = 1.08;
          const tipZ = -Math.sin(flap) * 0.55 - 0.12;
          const root = project(side * 0.1, 0.2 + bob, 0, yaw, pitch, baseScale);
          const upper = project(side * (span * 0.68), 0.72 + bob, tipZ * 0.5, yaw, pitch, baseScale);
          const tip = project(side * span, 0.16 + bob, tipZ, yaw, pitch, baseScale);
          const lower = project(side * (span * 0.66), -0.34 + bob, tipZ * 0.65, yaw, pitch, baseScale);
          const inner = project(side * 0.16, -0.22 + bob, 0.04, yaw, pitch, baseScale);

          const wg = ctx.createLinearGradient(root.sx, root.sy, tip.sx, tip.sy);
          wg.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, 0.9)`);
          wg.addColorStop(0.5, `rgba(${ar}, ${ag}, ${ab}, 0.35)`);
          wg.addColorStop(1, 'rgba(34, 211, 238, 0.18)');

          ctx.beginPath();
          ctx.moveTo(root.sx, root.sy);
          ctx.lineTo(upper.sx, upper.sy);
          ctx.lineTo(tip.sx, tip.sy);
          ctx.lineTo(lower.sx, lower.sy);
          ctx.lineTo(inner.sx, inner.sy);
          ctx.closePath();
          ctx.fillStyle = wg;
          ctx.fill();
          ctx.strokeStyle = `rgba(255, 255, 255, 0.45)`;
          ctx.lineWidth = 1.4;
          ctx.stroke();

          // Wing bone rib lines
          ctx.beginPath();
          ctx.moveTo(root.sx, root.sy);
          ctx.lineTo(tip.sx, tip.sy);
          ctx.moveTo(root.sx, root.sy);
          ctx.lineTo(lower.sx, lower.sy);
          ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.85)`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Center uploaded logo core
        const center = project(0, 0.04 + bob, 0.1, yaw, pitch, baseScale);
        if (logoImg.complete && logoImg.naturalWidth > 0) {
          const s = minDim * 0.24 * state.zoom;
          ctx.drawImage(logoImg, center.sx - s / 2, center.sy - s / 2, s, s);
        }
      } else {
        // Pets / Accessories / Shields / FX: floating 3D holographic dragon emblem + orbiting rings
        const orbitCount = item.type === 'fx' ? 6 : 2;
        for (let i = 0; i < orbitCount; i++) {
          const ang = elapsed * 1.4 + (i * Math.PI * 2) / orbitCount;
          const op = project(Math.cos(ang) * 0.72, Math.sin(ang * 1.3) * 0.28 + bob, Math.sin(ang) * 0.72, yaw, pitch, baseScale);
          ctx.beginPath();
          ctx.arc(op.sx, op.sy, item.type === 'fx' ? 5.5 : 4, 0, Math.PI * 2);
          ctx.fillStyle = i % 2 === 0 ? accent : '#22d3ee';
          ctx.shadowColor = accent;
          ctx.shadowBlur = 14;
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        const c = project(0, bob, 0, yaw, pitch, baseScale);
        if (item.type === 'shield') {
          ctx.beginPath();
          ctx.ellipse(c.sx, c.sy, minDim * 0.27 * Math.max(0.42, Math.abs(Math.cos(yaw))), minDim * 0.27, 0, 0, Math.PI * 2);
          const sg = ctx.createRadialGradient(c.sx, c.sy, 4, c.sx, c.sy, minDim * 0.27);
          sg.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, 0.85)`);
          sg.addColorStop(0.6, '#130b33');
          sg.addColorStop(1, '#22d3ee');
          ctx.fillStyle = sg;
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.65)';
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }

        // Draw real uploaded dragon artwork or logo
        const art = item.type === 'pet' || item.type === 'fx' ? dragonImg : logoImg;
        if (art.complete && art.naturalWidth > 0) {
          const s = minDim * (item.type === 'pet' ? 0.56 : 0.42) * state.zoom;
          const squeeze = Math.max(0.55, Math.abs(Math.cos(yaw * 0.7)));
          ctx.save();
          ctx.translate(c.sx, c.sy);
          ctx.scale(squeeze, 1);
          if (item.type === 'pet' || item.type === 'fx') {
            ctx.globalCompositeOperation = 'screen';
          }
          ctx.drawImage(art, -s / 2, -s / 2, s, s);
          ctx.restore();
        }
      }

      // Check subtle NexView script readiness attribute without spamming errors
      if (window.NexView?.supported) {
        host.dataset.nexviewEngine = 'ready';
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [item.id, item.type, item.accent, interactive]);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = rotRef.current;
    s.isDragging = true;
    s.px = e.clientX;
    s.py = e.clientY;
    s.vy = 0;
    s.lastTouch = performance.now();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = rotRef.current;
    if (!s.isDragging) return;
    const dx = e.clientX - s.px;
    const dy = e.clientY - s.py;
    s.px = e.clientX;
    s.py = e.clientY;
    s.yaw += dx * 0.012;
    s.pitch = Math.max(-0.55, Math.min(0.65, s.pitch + dy * 0.008));
    s.vy = dx * 0.35;
  };

  const onPointerUp = () => {
    rotRef.current.isDragging = false;
    setDragging(false);
  };

  const onWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    e.preventDefault();
    const s = rotRef.current;
    s.zoom = Math.max(0.75, Math.min(1.45, s.zoom * (e.deltaY > 0 ? 0.94 : 1.06)));
  };

  return (
    <div
      ref={hostRef}
      className={`relative h-full w-full overflow-hidden select-none ${className}`}
    >
      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
        className={`h-full w-full touch-pan-y ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        aria-label={`پیش‌نمایش سه‌بعدی ${item.fa}`}
      />
    </div>
  );
}
