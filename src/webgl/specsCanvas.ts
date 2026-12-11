// Interactive 3D Rotating Architectural Commerce Parcel & Dual-Node Wireframe
export function initSpecsCanvas(canvas: HTMLCanvasElement | null): () => void {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let angle = 0.4;
  const targetSpeed = 0.007;
  let hoverBoost = 0;
  let rafId = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  const onEnter = () => {
    hoverBoost = 0.018;
  };
  const onLeave = () => {
    hoverBoost = 0;
  };

  const parent = canvas.parentElement;
  parent?.addEventListener('pointerenter', onEnter);
  parent?.addEventListener('pointerleave', onLeave);
  window.addEventListener('resize', resize, { passive: true });
  resize();

  const cubeVerts: [number, number, number][] = [
    [-1, -1, -1],
    [1, -1, -1],
    [1, 1, -1],
    [-1, 1, -1],
    [-1, -1, 1],
    [1, -1, 1],
    [1, 1, 1],
    [-1, 1, 1],
  ];

  const cubeEdges: [number, number][] = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 4],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ];

  const innerVerts: [number, number, number][] = [
    [0, -1.25, 0],
    [1.25, 0, 0],
    [0, 0, 1.25],
    [-1.25, 0, 0],
    [0, 0, -1.25],
    [0, 1.25, 0],
  ];

  const innerEdges: [number, number][] = [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [5, 1],
    [5, 2],
    [5, 3],
    [5, 4],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 1],
  ];

  const project = (
    v: [number, number, number],
    rotY: number,
    rotX: number,
    cx: number,
    cy: number,
    scale: number
  ): [number, number] => {
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const x1 = v[0] * cosY - v[2] * sinY;
    const z1 = v[0] * sinY + v[2] * cosY;

    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);
    const y2 = v[1] * cosX - z1 * sinX;
    const z2 = v[1] * sinX + z1 * cosX;

    const persp = 4.2 / (4.2 - z2 * 0.45);
    return [cx + x1 * scale * persp, cy + y2 * scale * persp];
  };

  const draw = () => {
    resize();
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const strokeMain = isDark
      ? 'rgba(239, 243, 241, 0.24)'
      : 'rgba(17, 22, 20, 0.22)';
    const strokeAccent = isDark
      ? 'rgba(86, 118, 90, 0.88)'
      : 'rgba(61, 87, 64, 0.85)';

    const cx = w * 0.7;
    const cy = h * 0.46;
    const scale = Math.min(w, h) * 0.22;

    if (!prefersReduced) {
      angle += targetSpeed + hoverBoost;
    }

    const rotX = 0.42 + Math.sin(angle * 0.5) * 0.12;

    ctx.lineWidth = Math.max(1.2, w / 420);

    // Outer architectural parcel cube
    ctx.strokeStyle = strokeMain;
    const projectedOuter = cubeVerts.map((v) => project(v, angle, rotX, cx, cy, scale));
    for (const [a, b] of cubeEdges) {
      ctx.beginPath();
      ctx.moveTo(projectedOuter[a][0], projectedOuter[a][1]);
      ctx.lineTo(projectedOuter[b][0], projectedOuter[b][1]);
      ctx.stroke();
    }

    // Inner octahedral routing core
    ctx.strokeStyle = strokeAccent;
    const projectedInner = innerVerts.map((v) =>
      project(v, -angle * 1.15, rotX * 0.8, cx, cy, scale * 0.72)
    );
    for (const [a, b] of innerEdges) {
      ctx.beginPath();
      ctx.moveTo(projectedInner[a][0], projectedInner[a][1]);
      ctx.lineTo(projectedInner[b][0], projectedInner[b][1]);
      ctx.stroke();
    }

    // Orbital dispatch rings
    ctx.strokeStyle = strokeMain;
    ctx.beginPath();
    ctx.ellipse(cx, cy, scale * 1.65, scale * 0.46, -0.22, 0, Math.PI * 2);
    ctx.stroke();

    if (!prefersReduced) {
      rafId = requestAnimationFrame(draw);
    }
  };

  rafId = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(rafId);
    parent?.removeEventListener('pointerenter', onEnter);
    parent?.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('resize', resize);
  };
}
