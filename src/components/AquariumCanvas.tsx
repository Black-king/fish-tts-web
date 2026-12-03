import React, { useEffect, useRef } from 'react';

interface AquariumCanvasProps {
  analyser: AnalyserNode | null;
  isPlaying: boolean;
  synthesizing: boolean;
  bubbleBurstSeed: number;
  orbRef: React.RefObject<HTMLButtonElement | null>;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  warm: boolean;
}

interface Bubble {
  x: number;
  y: number;
  r: number;
  vy: number;
  wobbleOffset: number;
  alpha: number;
  depth: number;
}

interface Plankton {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  depth: number;
}

interface KelpStrand {
  xRatio: number;
  heightRatio: number;
  width: number;
  phase: number;
  speed: number;
  color: string;
  leafCount: number;
}

interface SpineFish {
  segments: Array<{ x: number; y: number }>;
  angle: number;
  targetAngle: number;
  speed: number;
  baseSpeed: number;
  segLen: number;
  scale: number;
  bodyStart: string;
  bodyEnd: string;
  blushColor: string;
  finInner: string;
  finOuter: string;
  tailPhase: number;
  wanderTimer: number;
  targetPoint: { x: number; y: number } | null;
  layer: 'far' | 'mid' | 'hero';
  alpha: number;
}

function createFish(
  startX: number,
  startY: number,
  scale: number,
  layer: 'far' | 'mid' | 'hero',
  palette: {
    bodyStart: string;
    bodyEnd: string;
    blushColor: string;
    finInner: string;
    finOuter: string;
  },
  baseSpeed: number,
  alpha = 1,
): SpineFish {
  const segCount = 13;
  const segLen = 9.2 * scale;
  const startAngle = Math.random() * Math.PI * 2;
  const segments = Array.from({ length: segCount }, (_, i) => ({
    x: startX - Math.cos(startAngle) * i * segLen,
    y: startY - Math.sin(startAngle) * i * segLen,
  }));
  return {
    segments,
    angle: startAngle,
    targetAngle: startAngle,
    speed: baseSpeed,
    baseSpeed,
    segLen,
    scale,
    ...palette,
    tailPhase: Math.random() * Math.PI * 2,
    wanderTimer: 50 + Math.random() * 110,
    targetPoint: null,
    layer,
    alpha,
  };
}

function angleDiff(target: number, current: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

const KELP_STRANDS: KelpStrand[] = [
  // Left lush underwater framing fronds
  { xRatio: 0.025, heightRatio: 0.42, width: 16, phase: 0.2, speed: 0.65, color: 'rgba(8, 52, 72, 0.56)', leafCount: 7 },
  { xRatio: 0.055, heightRatio: 0.34, width: 12, phase: 1.4, speed: 0.82, color: 'rgba(13, 78, 96, 0.44)', leafCount: 6 },
  { xRatio: 0.095, heightRatio: 0.24, width: 10, phase: 2.5, speed: 0.9, color: 'rgba(20, 102, 118, 0.3)', leafCount: 5 },
  { xRatio: 0.14, heightRatio: 0.16, width: 8, phase: 0.8, speed: 1.05, color: 'rgba(15, 76, 94, 0.24)', leafCount: 4 },
  // Right lush underwater framing fronds
  { xRatio: 0.975, heightRatio: 0.44, width: 16, phase: 0.9, speed: 0.6, color: 'rgba(8, 52, 72, 0.56)', leafCount: 7 },
  { xRatio: 0.942, heightRatio: 0.33, width: 12, phase: 2.1, speed: 0.78, color: 'rgba(13, 78, 96, 0.42)', leafCount: 6 },
  { xRatio: 0.902, heightRatio: 0.23, width: 10, phase: 3.1, speed: 0.92, color: 'rgba(20, 102, 118, 0.28)', leafCount: 5 },
  { xRatio: 0.858, heightRatio: 0.15, width: 8, phase: 1.7, speed: 1.0, color: 'rgba(15, 76, 94, 0.22)', leafCount: 4 },
];

export const AquariumCanvas: React.FC<AquariumCanvasProps> = ({
  analyser,
  isPlaying,
  synthesizing,
  bubbleBurstSeed,
  orbRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ripplesRef = useRef<Ripple[]>([]);
  const bubblesRef = useRef<Bubble[]>([]);
  const fishesRef = useRef<SpineFish[]>([]);

  const stateRef = useRef({ analyser, isPlaying, synthesizing, orbRef });
  stateRef.current = { analyser, isPlaying, synthesizing, orbRef };

  // Spawn delicate bubbles when typing in composer
  useEffect(() => {
    if (bubbleBurstSeed === 0) return;
    const width = window.innerWidth || 1200;
    const height = window.innerHeight || 800;
    const cx = width * 0.5 + (Math.random() - 0.5) * Math.min(520, width * 0.48);
    bubblesRef.current.push({
      x: cx,
      y: height - 155,
      r: 2 + Math.random() * 4.2,
      vy: 0.65 + Math.random() * 0.9,
      wobbleOffset: Math.random() * Math.PI * 2,
      alpha: 0.65,
      depth: 1,
    });
  }, [bubbleBurstSeed]);

  const handleWaterClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const x = e.clientX;
    const y = e.clientY;
    ripplesRef.current.push(
      { x, y, r: 6, maxR: 150, alpha: 0.72, warm: true },
      { x, y, r: 2, maxR: 96, alpha: 0.46, warm: false },
    );
    for (let i = 0; i < 6; i++) {
      bubblesRef.current.push({
        x: x + (Math.random() - 0.5) * 32,
        y: y + (Math.random() - 0.5) * 20,
        r: 1.8 + Math.random() * 4.4,
        vy: 0.5 + Math.random() * 0.95,
        wobbleOffset: Math.random() * Math.PI * 2,
        alpha: 0.72,
        depth: 0.9 + Math.random() * 0.3,
      });
    }
    const heroFish = fishesRef.current.find((f) => f.layer === 'hero');
    if (heroFish) {
      heroFish.targetPoint = { x, y };
      heroFish.wanderTimer = 190;
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const initW = window.innerWidth || 1440;
    const initH = window.innerHeight || 900;

    // 2 far misty silhouette fish + 2 midground companions + 1 luminous watercolor silk koi hero
    fishesRef.current = [
      createFish(
        initW * 0.24,
        initH * 0.28,
        0.58,
        'far',
        {
          bodyStart: '#7ad2dc',
          bodyEnd: '#2e8da0',
          blushColor: 'rgba(182, 245, 250, 0.35)',
          finInner: 'rgba(165, 238, 246, 0.38)',
          finOuter: 'rgba(165, 238, 246, 0.05)',
        },
        0.65,
        0.34,
      ),
      createFish(
        initW * 0.78,
        initH * 0.5,
        0.5,
        'far',
        {
          bodyStart: '#6ac4d4',
          bodyEnd: '#257c94',
          blushColor: 'rgba(160, 236, 246, 0.3)',
          finInner: 'rgba(160, 236, 246, 0.35)',
          finOuter: 'rgba(160, 236, 246, 0.04)',
        },
        0.58,
        0.28,
      ),
      createFish(
        initW * 0.26,
        initH * 0.44,
        0.72,
        'mid',
        {
          bodyStart: '#eafbfd',
          bodyEnd: '#89dae2',
          blushColor: 'rgba(42, 178, 190, 0.65)',
          finInner: 'rgba(222, 252, 255, 0.68)',
          finOuter: 'rgba(175, 242, 248, 0.08)',
        },
        1.02,
        0.88,
      ),
      createFish(
        initW * 0.74,
        initH * 0.3,
        0.64,
        'mid',
        {
          bodyStart: '#eefcff',
          bodyEnd: '#9adbe8',
          blushColor: 'rgba(56, 168, 198, 0.65)',
          finInner: 'rgba(220, 248, 255, 0.72)',
          finOuter: 'rgba(182, 236, 250, 0.08)',
        },
        0.96,
        0.86,
      ),
      createFish(
        initW * 0.32,
        initH * 0.34,
        1.32,
        'hero',
        {
          bodyStart: '#fbffff',
          bodyEnd: '#cdeef2',
          blushColor: 'rgba(32, 178, 174, 0.78)',
          finInner: 'rgba(232, 254, 255, 0.84)',
          finOuter: 'rgba(176, 242, 246, 0.06)',
        },
        1.28,
        1.0,
      ),
    ];

    const planktons: Plankton[] = Array.from({ length: 58 }, () => {
      const depth = 0.35 + Math.random() * 0.95;
      return {
        x: Math.random() * initW,
        y: Math.random() * initH,
        r: (0.7 + Math.random() * 2.1) * depth,
        vx: (Math.random() - 0.5) * 0.22 * depth,
        vy: (-0.06 - Math.random() * 0.16) * depth,
        alpha: (0.14 + Math.random() * 0.34) * depth,
        depth,
      };
    });

    for (let i = 0; i < 18; i++) {
      bubblesRef.current.push({
        x: Math.random() * initW,
        y: Math.random() * initH,
        r: 1.4 + Math.random() * 3.8,
        vy: 0.3 + Math.random() * 0.65,
        wobbleOffset: Math.random() * Math.PI * 2,
        alpha: 0.32 + Math.random() * 0.38,
        depth: 0.6 + Math.random() * 0.6,
      });
    }

    const freqData = new Uint8Array(128);
    let t = 0;
    let smoothEnergy = 0;
    let frameId = 0;

    const drawDistantReef = (width: number, height: number, time: number) => {
      // Far soft abyssal ridge
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.lineTo(0, height * 0.84);
      ctx.bezierCurveTo(
        width * 0.14,
        height * 0.72,
        width * 0.25,
        height * 0.92,
        width * 0.44,
        height * 0.88,
      );
      ctx.bezierCurveTo(
        width * 0.62,
        height * 0.85,
        width * 0.8,
        height * 0.74,
        width,
        height * 0.82,
      );
      ctx.lineTo(width, height);
      ctx.closePath();
      const reefGrad = ctx.createLinearGradient(0, height * 0.72, 0, height);
      reefGrad.addColorStop(0, 'rgba(9, 49, 71, 0.34)');
      reefGrad.addColorStop(1, 'rgba(5, 25, 40, 0.72)');
      ctx.fillStyle = reefGrad;
      ctx.fill();

      // Closer darker corner reef silhouettes for parallax framing
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.lineTo(0, height * 0.78);
      ctx.quadraticCurveTo(width * 0.12, height * 0.86, width * 0.26, height);
      ctx.closePath();
      ctx.fillStyle = 'rgba(5, 29, 45, 0.56)';
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(width, height);
      ctx.lineTo(width, height * 0.76);
      ctx.quadraticCurveTo(width * 0.88, height * 0.87, width * 0.74, height);
      ctx.closePath();
      ctx.fill();

      // Swaying translucent kelp strands framing left and right edges
      for (const strand of KELP_STRANDS) {
        const baseX = width * strand.xRatio;
        const baseY = height + 8;
        const h = height * strand.heightRatio;
        const sway = Math.sin(time * strand.speed + strand.phase) * 26;
        const midSway = Math.sin(time * strand.speed * 0.85 + strand.phase - 0.8) * 14;

        ctx.strokeStyle = strand.color;
        ctx.lineWidth = Math.max(2, strand.width * 0.22);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(baseX, baseY);
        ctx.bezierCurveTo(
          baseX + midSway,
          baseY - h * 0.38,
          baseX + sway * 0.7,
          baseY - h * 0.72,
          baseX + sway,
          baseY - h,
        );
        ctx.stroke();

        // Delicate swaying kelp blades along stem
        ctx.fillStyle = strand.color;
        for (let i = 1; i <= strand.leafCount; i++) {
          const u = i / (strand.leafCount + 0.6);
          const lx = baseX + sway * u * u + midSway * (1 - u) * u;
          const ly = baseY - h * u;
          const side = i % 2 === 0 ? 1 : -1;
          const leafLen = strand.width * (1.85 - u * 0.65);
          const leafAng =
            -Math.PI / 2 + side * 0.72 + Math.sin(time * strand.speed + i) * 0.16;

          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(leafAng);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(leafLen * 0.5, side * leafLen * 0.28, leafLen, 0);
          ctx.quadraticCurveTo(leafLen * 0.5, -side * leafLen * 0.22, 0, 0);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();
    };

    const drawSurfaceCaustics = (width: number, height: number, time: number, energy: number) => {
      ctx.save();
      // Sunlit crown glow at top center
      const sunGlow = ctx.createRadialGradient(
        width * 0.5,
        -height * 0.08,
        20,
        width * 0.5,
        height * 0.04,
        width * 0.58,
      );
      sunGlow.addColorStop(0, `rgba(244, 255, 255, ${0.58 + energy * 0.18})`);
      sunGlow.addColorStop(0.45, `rgba(176, 238, 244, ${0.22 + energy * 0.1})`);
      sunGlow.addColorStop(1, 'rgba(176, 238, 244, 0)');
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, width, height);

      // Gentle undulating surface refraction ribbons along top edge
      for (let r = 0; r < 3; r++) {
        ctx.beginPath();
        const baseY = 18 + r * 22;
        for (let x = 0; x <= width; x += 14) {
          const y =
            baseY +
            Math.sin(x * 0.008 + time * (1.1 + r * 0.25) + r * 2.1) * (8 + r * 3) +
            Math.cos(x * 0.017 - time * 0.8 + r) * 4;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.22 - r * 0.055 + energy * 0.1})`;
        ctx.lineWidth = 2.2 - r * 0.5;
        ctx.stroke();
      }

      // Soft angled volumetric sun shafts
      for (let i = 0; i < 6; i++) {
        const beamX = width * (0.1 + i * 0.16) + Math.sin(time * 0.45 + i * 1.3) * 42;
        const beamW = 55 + (i % 3) * 44;
        const grad = ctx.createLinearGradient(beamX, 0, beamX + 120, height * 0.82);
        const alpha = (0.11 + (i === 2 || i === 3 ? 0.06 : 0)) + energy * 0.11;
        grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        grad.addColorStop(0.5, `rgba(202, 248, 252, ${alpha * 0.36})`);
        grad.addColorStop(1, 'rgba(202, 248, 252, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(beamX - beamW * 0.38, 0);
        ctx.lineTo(beamX + beamW * 0.38, 0);
        ctx.lineTo(beamX + beamW * 1.65, height * 0.88);
        ctx.lineTo(beamX - beamW * 0.05, height * 0.88);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    };

    const drawFish = (fish: SpineFish, energy: number, time: number) => {
      const segs = fish.segments;
      const widths = [
        0.5, 0.84, 1.0, 0.96, 0.86, 0.74, 0.6, 0.46, 0.34, 0.24, 0.15, 0.09, 0.05,
      ].map((w) => w * 17.5 * fish.scale);

      const leftPts: Array<{ x: number; y: number }> = [];
      const rightPts: Array<{ x: number; y: number }> = [];

      for (let i = 0; i < segs.length; i++) {
        const curr = segs[i];
        const prev = segs[Math.max(0, i - 1)];
        const next = segs[Math.min(segs.length - 1, i + 1)];
        const dx = prev.x - next.x;
        const dy = prev.y - next.y;
        const ang = i === 0 ? fish.angle : Math.atan2(dy, dx);
        const perp = ang + Math.PI / 2;
        const w = widths[i];
        leftPts.push({ x: curr.x + Math.cos(perp) * w, y: curr.y + Math.sin(perp) * w });
        rightPts.push({ x: curr.x - Math.cos(perp) * w, y: curr.y - Math.sin(perp) * w });
      }

      const noseX = segs[0].x + Math.cos(fish.angle) * 14 * fish.scale;
      const noseY = segs[0].y + Math.sin(fish.angle) * 14 * fish.scale;

      ctx.save();
      ctx.globalAlpha = fish.alpha;

      // Soft deep water cast shadow for hero & mid fish
      if (fish.layer !== 'far') {
        ctx.save();
        ctx.translate(12 * fish.scale, 26 * fish.scale);
        ctx.fillStyle = fish.layer === 'hero' ? 'rgba(5, 26, 40, 0.16)' : 'rgba(5, 26, 40, 0.09)';
        ctx.beginPath();
        ctx.moveTo(noseX, noseY);
        for (const p of leftPts) ctx.lineTo(p.x, p.y);
        for (let i = rightPts.length - 1; i >= 0; i--) ctx.lineTo(rightPts[i].x, rightPts[i].y);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Silky translucent veil pectoral fins
      const shoulder = segs[2];
      const bodyAng = Math.atan2(segs[1].y - segs[3].y, segs[1].x - segs[3].x);
      const flutter = Math.sin(fish.tailPhase * 0.72) * 0.24 + energy * 0.34;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(shoulder.x, shoulder.y);
        ctx.rotate(bodyAng + side * (1.12 + flutter));
        const finGrad = ctx.createLinearGradient(0, 0, 32 * fish.scale, 0);
        finGrad.addColorStop(0, fish.finInner);
        finGrad.addColorStop(1, fish.finOuter);
        ctx.fillStyle = finGrad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(
          14 * fish.scale,
          side * 15 * fish.scale,
          28 * fish.scale,
          side * 12 * fish.scale,
          34 * fish.scale,
          side * 2 * fish.scale,
        );
        ctx.quadraticCurveTo(16 * fish.scale, side * -5 * fish.scale, 0, 0);
        ctx.fill();
        ctx.restore();
      }

      // Flowing dual-veil translucent caudal tail fin
      const tailBase = segs[segs.length - 1];
      const tailPrev = segs[segs.length - 3];
      const tailAng = Math.atan2(tailBase.y - tailPrev.y, tailBase.x - tailPrev.x);
      const tailSway = Math.sin(fish.tailPhase) * (0.28 + energy * 0.42);
      ctx.save();
      ctx.translate(tailBase.x, tailBase.y);
      ctx.rotate(tailAng + tailSway);
      const tailGrad = ctx.createLinearGradient(0, 0, 42 * fish.scale, 0);
      tailGrad.addColorStop(0, fish.finInner);
      tailGrad.addColorStop(1, fish.finOuter);
      ctx.fillStyle = tailGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(
        14 * fish.scale,
        -16 * fish.scale,
        28 * fish.scale,
        -24 * fish.scale,
        42 * fish.scale,
        -18 * fish.scale,
      );
      ctx.quadraticCurveTo(22 * fish.scale, 0, 42 * fish.scale, 18 * fish.scale);
      ctx.bezierCurveTo(
        28 * fish.scale,
        24 * fish.scale,
        14 * fish.scale,
        16 * fish.scale,
        0,
        0,
      );
      ctx.fill();
      ctx.restore();

      // Main sculpted body with soft pearl gradient
      const bodyGrad = ctx.createLinearGradient(
        noseX,
        noseY,
        tailBase.x,
        tailBase.y,
      );
      bodyGrad.addColorStop(0, fish.bodyStart);
      bodyGrad.addColorStop(1, fish.bodyEnd);

      ctx.beginPath();
      ctx.moveTo(noseX, noseY);
      for (const p of leftPts) ctx.lineTo(p.x, p.y);
      for (let i = rightPts.length - 1; i >= 0; i--) ctx.lineTo(rightPts[i].x, rightPts[i].y);
      ctx.closePath();
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      // Soft watercolor organic koi markings (clipped inside body, radial gradient blush!)
      ctx.save();
      ctx.clip();
      const spots = [
        { seg: segs[1], r: 15 * fish.scale, a: 0.92 },
        { seg: segs[4], r: 14 * fish.scale, a: 0.85 },
        { seg: segs[7], r: 10 * fish.scale, a: 0.72 },
      ];
      for (const sp of spots) {
        const sg = ctx.createRadialGradient(sp.seg.x, sp.seg.y, 1, sp.seg.x, sp.seg.y, sp.r);
        sg.addColorStop(0, fish.blushColor);
        sg.addColorStop(0.68, fish.blushColor);
        sg.addColorStop(1, 'rgba(32, 178, 174, 0)');
        ctx.globalAlpha = fish.alpha * sp.a;
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sp.seg.x, sp.seg.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Shimmering sunlight caustic ribbon across hero fish back
      if (fish.layer === 'hero') {
        const shimmer = 0.25 + Math.sin(time * 2.4) * 0.12 + energy * 0.2;
        ctx.globalAlpha = shimmer;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4 * fish.scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 1; i < 8; i++) {
          if (i === 1) ctx.moveTo(segs[i].x, segs[i].y);
          else ctx.lineTo(segs[i].x, segs[i].y);
        }
        ctx.stroke();
      }
      ctx.restore();

      // Eyes (omit on far mist silhouettes for cleaner atmospheric depth)
      if (fish.layer !== 'far') {
        const head = segs[0];
        const eyePerp = fish.angle + Math.PI / 2;
        for (const side of [-1, 1]) {
          const ex =
            head.x +
            Math.cos(fish.angle) * 4 * fish.scale +
            Math.cos(eyePerp) * side * 6.4 * fish.scale;
          const ey =
            head.y +
            Math.sin(fish.angle) * 4 * fish.scale +
            Math.sin(eyePerp) * side * 6.4 * fish.scale;
          ctx.fillStyle = '#0d2b3e';
          ctx.beginPath();
          ctx.arc(ex, ey, 1.85 * fish.scale, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    };

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth || 1440;
      const height = window.innerHeight || 900;

      if (
        canvas.width !== Math.floor(width * dpr) ||
        canvas.height !== Math.floor(height * dpr)
      ) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }

      const {
        analyser: activeAnalyser,
        isPlaying: playing,
        synthesizing: synth,
        orbRef: activeOrbRef,
      } = stateRef.current;

      let instantEnergy = 0;
      if (activeAnalyser && playing) {
        activeAnalyser.getByteFrequencyData(freqData);
        let sum = 0;
        for (let i = 0; i < 48; i++) sum += freqData[i];
        instantEnergy = sum / (48 * 255);
      }
      smoothEnergy += (instantEnergy - smoothEnergy) * 0.14;
      t += 0.013 + smoothEnergy * 0.032;

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Rich Atmospheric Coastal-to-Deep Ocean Gradient
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#c2eef2');
      bg.addColorStop(0.22, '#62b6c7');
      bg.addColorStop(0.58, '#1e6685');
      bg.addColorStop(0.86, '#0d3b55');
      bg.addColorStop(1, '#072235');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // 2. Top surface caustics & sunbeams
      drawSurfaceCaustics(width, height, t, smoothEnergy);

      // 3. Distant underwater ridges & swaying kelp framing
      drawDistantReef(width, height, t);

      // 4. Centerpiece Acoustic Field Aura locked pixel-precisely to the VoiceMedallion orb
      let orbX = width * 0.5;
      let orbY = height * 0.32;
      let orbVisible = true;
      const orbEl = activeOrbRef.current;
      if (orbEl) {
        const rect = orbEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          orbX = rect.left + rect.width / 2;
          orbY = rect.top + rect.height / 2;
        }
        const stageEl = orbEl.closest('.voice-medallion-stage');
        if (stageEl && stageEl.classList.contains('is-hidden')) {
          orbVisible = false;
        }
      }

      if (orbVisible) {
        // Subtle permanent luminous water halo behind orb
        const orbGlow = ctx.createRadialGradient(
          orbX,
          orbY,
          24,
          orbX,
          orbY,
          playing ? 220 + smoothEnergy * 110 : 165,
        );
        orbGlow.addColorStop(
          0,
          `rgba(215, 252, 255, ${playing ? 0.24 + smoothEnergy * 0.22 : 0.14})`,
        );
        orbGlow.addColorStop(
          0.55,
          `rgba(110, 218, 232, ${playing ? 0.11 + smoothEnergy * 0.1 : 0.05})`,
        );
        orbGlow.addColorStop(1, 'rgba(110, 218, 232, 0)');
        ctx.fillStyle = orbGlow;
        ctx.beginPath();
        ctx.arc(orbX, orbY, 340, 0, Math.PI * 2);
        ctx.fill();

        // Dynamic liquid sound rings radiating concentrically from the avatar orb
        const ringCount = playing || synth ? 4 : 2;
        for (let rIdx = 0; rIdx < ringCount; rIdx++) {
          const baseR = (playing ? 76 : 70) + rIdx * 26 + smoothEnergy * 40;
          ctx.beginPath();
          const steps = 72;
          for (let s = 0; s <= steps; s++) {
            const ang = (s / steps) * Math.PI * 2;
            let wave = Math.sin(ang * 3 + t * 1.4 + rIdx) * 3.2;
            if (playing && activeAnalyser) {
              const bin = freqData[Math.floor((s / steps) * 48)] / 255;
              wave += bin * (26 - rIdx * 5);
            } else if (synth) {
              wave += Math.sin(ang * 5 - t * 3.5 + rIdx) * 8;
            }
            const px = orbX + Math.cos(ang) * (baseR + wave);
            const py = orbY + Math.sin(ang) * (baseR + wave);
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          if (synth) {
            ctx.strokeStyle = `rgba(116, 242, 236, ${0.42 - rIdx * 0.09})`;
          } else if (playing) {
            ctx.strokeStyle = `rgba(224, 253, 255, ${0.42 - rIdx * 0.09 + smoothEnergy * 0.25})`;
          } else {
            ctx.strokeStyle = `rgba(225, 252, 255, ${0.15 - rIdx * 0.05})`;
          }
          ctx.lineWidth = rIdx === 0 ? 1.8 : 1.1;
          ctx.stroke();
        }
      }

      // 5. Drifting bokeh light motes
      for (const p of planktons) {
        p.x += p.vx + Math.sin(t + p.y * 0.01) * 0.16;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.fillStyle = `rgba(240, 254, 255, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. Update & draw parallax fish (far -> mid -> hero)
      const swimMinX = 72;
      const swimMaxX = Math.max(220, width - 72);
      const swimMinY = 82;
      const swimMaxY = Math.max(240, height - 250);

      for (const fish of fishesRef.current) {
        fish.wanderTimer -= 1;

        if (fish.targetPoint) {
          const head = fish.segments[0];
          const dx = fish.targetPoint.x - head.x;
          const dy = fish.targetPoint.y - head.y;
          if (Math.hypot(dx, dy) < 46 || fish.wanderTimer <= 0) {
            fish.targetPoint = null;
          } else {
            fish.targetAngle = Math.atan2(dy, dx);
          }
        } else if (fish.wanderTimer <= 0) {
          const rx = swimMinX + Math.random() * (swimMaxX - swimMinX);
          const ry = swimMinY + Math.random() * (swimMaxY - swimMinY);
          const head = fish.segments[0];
          fish.targetAngle = Math.atan2(ry - head.y, rx - head.x);
          fish.wanderTimer = 90 + Math.random() * 145;
        }

        const head = fish.segments[0];
        if (head.x < swimMinX) fish.targetAngle = 0;
        else if (head.x > swimMaxX) fish.targetAngle = Math.PI;
        if (head.y < swimMinY) fish.targetAngle = Math.PI * 0.45;
        else if (head.y > swimMaxY) fish.targetAngle = -Math.PI * 0.45;

        const turnRate =
          fish.layer === 'hero' ? 0.03 + smoothEnergy * 0.028 : 0.022;
        fish.angle += angleDiff(fish.targetAngle, fish.angle) * turnRate;

        const boost =
          fish.layer === 'far'
            ? 1 + smoothEnergy * 0.4
            : playing
              ? 1 + smoothEnergy * 1.4
              : synth
                ? 1.3
                : 1;
        fish.speed += (fish.baseSpeed * boost - fish.speed) * 0.08;
        fish.tailPhase += 0.1 + fish.speed * 0.044;

        const moveAngle = fish.angle + Math.sin(fish.tailPhase) * 0.055;
        head.x += Math.cos(moveAngle) * fish.speed;
        head.y += Math.sin(moveAngle) * fish.speed;

        for (let i = 1; i < fish.segments.length; i++) {
          const prev = fish.segments[i - 1];
          const curr = fish.segments[i];
          const dx = curr.x - prev.x;
          const dy = curr.y - prev.y;
          const ang = Math.atan2(dy, dx);
          curr.x = prev.x + Math.cos(ang) * fish.segLen;
          curr.y = prev.y + Math.sin(ang) * fish.segLen;
        }

        drawFish(fish, smoothEnergy, t);
      }

      // 7. Organic bubbles lifting off gently around the medallion orb rim during playback
      if (playing && orbVisible && Math.random() < 0.09 + smoothEnergy * 0.24) {
        const angle = Math.random() * Math.PI * 2;
        const rimR = 62 + Math.random() * 18;
        bubblesRef.current.push({
          x: orbX + Math.cos(angle) * rimR,
          y: orbY + Math.sin(angle) * rimR,
          r: 1.6 + Math.random() * 3.4,
          vy: 0.55 + Math.random() * 0.85,
          wobbleOffset: Math.random() * Math.PI * 2,
          alpha: 0.62,
          depth: 1,
        });
      }

      // 8. Click ripples
      ripplesRef.current = ripplesRef.current.filter((rp) => {
        rp.r += 2.6;
        rp.alpha *= 0.954;
        if (rp.alpha < 0.02 || rp.r > rp.maxR) return false;
        ctx.strokeStyle = rp.warm
          ? `rgba(255, 244, 232, ${rp.alpha})`
          : `rgba(202, 249, 255, ${rp.alpha})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
        return true;
      });

      // 9. Rising specular bubbles
      bubblesRef.current = bubblesRef.current.filter((b) => {
        b.y -= b.vy;
        b.x += Math.sin(b.y * 0.035 + b.wobbleOffset) * 0.45;
        if (b.y < -14) return false;

        ctx.strokeStyle = `rgba(235, 253, 255, ${b.alpha})`;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 255, 255, ${b.alpha * 0.9})`;
        ctx.beginPath();
        ctx.arc(
          b.x - b.r * 0.32,
          b.y - b.r * 0.32,
          Math.max(0.7, b.r * 0.25),
          0,
          Math.PI * 2,
        );
        ctx.fill();
        return true;
      });

      ctx.restore();
      frameId = requestAnimationFrame(draw);
    };

    frameId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="aquarium-canvas"
      onClick={handleWaterClick}
      aria-label="动态海洋声场画布，点击水面可与游鱼互动"
    />
  );
};
