const canvas = document.querySelector('.backdrop');
const context = canvas.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const pointer = { x: Infinity, y: Infinity };
let nodes = [];
let width = 0;
let height = 0;
let nodeColor;
let linkColor;
let frame;
let previousTime;
let pulseTime = 0;
let connectionRadius = 150;

function draw(step = 0) {
  context.clearRect(0, 0, width, height);
  pulseTime += step;
  for (const node of nodes) {
    const dx = node.x - pointer.x;
    const dy = node.y - pointer.y;
    const distance = Math.hypot(dx, dy);
    const push = distance > 0 && distance < 145 ? (1 - distance / 145) * 1.1 / distance : 0;
    node.x += (node.vx + (push ? dx * push : 0)) * step;
    node.y += (node.vy + (push ? dy * push : 0)) * step;
    if (node.x < -15) node.x = width + 15;
    if (node.x > width + 15) node.x = -15;
    if (node.y < -15) node.y = height + 15;
    if (node.y > height + 15) node.y = -15;
  }

  context.strokeStyle = linkColor;
  for (const [index, node] of nodes.entries()) {
    for (let next = index + 1; next < nodes.length; next++) {
      const other = nodes[next];
      const distance = Math.hypot(node.x - other.x, node.y - other.y);
      if (distance >= connectionRadius) continue;
      const nearPointer = Math.hypot(node.x - pointer.x, node.y - pointer.y) < 160
        || Math.hypot(other.x - pointer.x, other.y - pointer.y) < 160;
      context.globalAlpha = (1 - distance / connectionRadius) * (nearPointer ? 0.85 : 0.52);
      context.beginPath();
      context.moveTo(node.x, node.y);
      context.lineTo(other.x, other.y);
      context.stroke();
    }
  }

  context.fillStyle = nodeColor;
  for (const node of nodes) {
    const nearPointer = Math.hypot(node.x - pointer.x, node.y - pointer.y) < 140;
    const pulse = (Math.sin(pulseTime * 0.027 + node.phase) + 1) / 2;
    context.globalAlpha = nearPointer ? 0.95 : 0.46 + pulse * 0.22;
    context.beginPath();
    context.arc(node.x, node.y, nearPointer ? 2.7 : 1.5 + pulse * 0.6, 0, Math.PI * 2);
    context.fill();
  }
}

function resize() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  const scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = width * scale;
  canvas.height = height * scale;
  context.setTransform(scale, 0, 0, scale, 0, 0);
  connectionRadius = width < 720 ? 110 : 160;
  const count = Math.max(32, Math.min(150, Math.round(width * height / 8400)));
  nodes = Array.from({ length: count }, () => ({
    phase: Math.random() * Math.PI * 2,
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.45,
    vy: (Math.random() - 0.5) * 0.45,
  }));
  draw();
}

function updateColors() {
  const style = getComputedStyle(canvas);
  nodeColor = style.getPropertyValue('--network-node').trim();
  linkColor = style.getPropertyValue('--network-link').trim();
  draw();
}

function animate(time) {
  const step = previousTime ? Math.min((time - previousTime) / 16.67, 2) : 0;
  previousTime = time;
  draw(step);
  frame = requestAnimationFrame(animate);
}

function updateMotion() {
  cancelAnimationFrame(frame);
  previousTime = 0;
  pointer.x = pointer.y = Infinity;
  draw();
  if (!reducedMotion.matches) frame = requestAnimationFrame(animate);
}

window.addEventListener('pointermove', event => {
  if (reducedMotion.matches || event.pointerType === 'touch') return;
  const bounds = canvas.getBoundingClientRect();
  pointer.x = event.clientX - bounds.left;
  pointer.y = event.clientY - bounds.top;
}, { passive: true });
document.documentElement.addEventListener('pointerleave', () => {
  pointer.x = pointer.y = Infinity;
});
reducedMotion.addEventListener('change', updateMotion);
new ResizeObserver(resize).observe(canvas);
new MutationObserver(updateColors).observe(document.documentElement, {
  attributeFilter: ['data-theme'],
});
updateColors();
resize();
updateMotion();
