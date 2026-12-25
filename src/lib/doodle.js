/**
 * The doodle pad. The drawing is a list of strokes and stamps, not just pixels, so a stamp
 * can still be moved, resized, turned or thrown away after more has been drawn.
 *
 * Every change makes a new list, which is what undo and redo step through.
 */
import { boxOnScreen } from '@/lib/screen';
import { STAMPS, drawStamp, stampSvg } from '@/lib/stamps';

const SIDE = 720; // the canvas is always SIDE x SIDE, whatever size it's shown at
const PAPER = '#ffffff';
const INK = '#151515';
const SHADE = '#aaaaaa'; // one of the four greys the printer has, so it comes out even
const WIDTHS = { pen: [6, 11, 20], brush: [13, 22, 38], shade: [34, 58, 96], dots: [9, 14, 22], eraser: [28, 54, 100] };
const STAMP_SIZE = 200;
const MAX_STEPS = 60;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, r: (a.r + b.r) / 2 });
const isFilled = (tool) => tool === 'brush' || tool === 'dots';
const blob = (path, x, y, r) => { path.moveTo(x + r, y); path.arc(x, y, r, 0, Math.PI * 2); };

/** The piece of a stroke that its newest point adds, rounded off through the middle of each step. */
function pieceOf(stroke, isLast) {
  const path = new Path2D();
  const { pts, tool, width } = stroke;
  const [a, b, c] = [pts.at(-3), pts.at(-2), pts.at(-1)];
  if (tool === 'dots') {
    const from = b || c;
    const length = Math.hypot(c.x - from.x, c.y - from.y);
    for (; !isLast && stroke.gap <= length; stroke.gap += width * 1.9) {
      const t = length ? stroke.gap / length : 0;
      blob(path, from.x + (c.x - from.x) * t, from.y + (c.y - from.y) * t, width / 2);
    }
    if (!isLast) stroke.gap -= length;
    return path;
  }
  if (!b) {
    if (tool === 'brush') blob(path, c.x, c.y, c.r);
    else { path.moveTo(c.x, c.y); path.lineTo(c.x + 0.1, c.y); }
    return path;
  }
  const start = isLast ? mid(b, c) : a ? mid(a, b) : b;
  const end = isLast ? c : mid(b, c);
  const bend = isLast ? mid(start, c) : b;
  if (tool !== 'brush') {
    path.moveTo(start.x, start.y);
    path.quadraticCurveTo(bend.x, bend.y, end.x, end.y);
    return path;
  }
  const steps = Math.max(1, Math.ceil(Math.hypot(end.x - start.x, end.y - start.y) / Math.max(1.6, start.r * 0.35)));
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const at = (k) => (1 - t) ** 2 * start[k] + 2 * t * (1 - t) * bend[k] + t ** 2 * end[k];
    blob(path, at('x'), at('y'), at('r'));
  }
  return path;
}

function ink(ctx, { tool, width }, path) {
  const color = tool === 'eraser' ? PAPER : tool === 'shade' ? SHADE : INK;
  // Shading never covers lines that are already there
  ctx.globalCompositeOperation = tool === 'shade' ? 'darken' : 'source-over';
  if (isFilled(tool)) {
    ctx.fillStyle = color;
    ctx.fill(path);
  } else {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke(path);
  }
  ctx.globalCompositeOperation = 'source-over';
}

/**
 * @param root      the doodle pane from studio-markup.js
 * @param onChange  called whenever the drawing changed
 * @param onClear   called when everything was wiped
 * @param calm      () => true when the visitor asked for less motion
 */
export function mountDoodle({ root, onChange, onClear, calm }) {
  const $ = (sel) => root.querySelector(sel);
  const $$ = (sel) => Array.from(root.querySelectorAll(sel));
  const canvas = $('#doodleCanvas');
  const ctx = canvas.getContext('2d');
  const frame = $('#stampFrame');
  const grip = $('#stampGrip');

  let nextId = 1;
  let items = [{ id: 0, kind: 'cat', x: SIDE / 2, y: SIDE / 2, size: 300, turn: 0, flip: false }];
  let steps = [items];
  let at = 0;
  let mode = 'draw';
  let tool = 'pen';
  let weight = 1;
  let armed = 'heart';
  let picked = null; // id of the stamp with the frame around it
  let stroke = null;
  let action = null; // what the fingers are doing in stamp mode
  let press = null; // the little thud when a stamp lands
  let raf = 0;
  let frozen = null; // pictures of everything around the stamp that's moving
  const fingers = new Map();

  /* ---------------------------------------------------------------- Drawing it */
  const stampOf = (id) => items.find((it) => it.id === id && it.kind);

  function paintItem(target, item) {
    if (!item.kind) { ink(target, item, item.path); return; }
    if (press && press.id === item.id) {
      target.globalAlpha = press.alpha;
      drawStamp(target, { ...item, size: item.size * press.scale });
      target.globalAlpha = 1;
    } else drawStamp(target, item);
  }

  function paint() {
    raf = 0;
    if (press) {
      const t = clamp((performance.now() - press.start) / 260, 0, 1);
      press.scale = t < 0.6 ? 1.5 - 0.56 * (t / 0.6) ** 2 : 0.94 + 0.06 * ((t - 0.6) / 0.4);
      press.alpha = Math.min(1, 0.25 + t * 1.6);
      if (t === 1) { press = null; onChange(); } // the preview shows it once it has landed
      else repaint();
    }
    if (action && frozen?.id === action.s.id) {
      ctx.drawImage(frozen.below.layer, 0, 0);
      paintItem(ctx, stampOf(frozen.id));
      frozen.above.forEach(({ layer, op }) => {
        ctx.globalCompositeOperation = op;
        ctx.drawImage(layer, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
      });
    } else {
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, SIDE, SIDE);
      items.forEach((it) => paintItem(ctx, it));
    }
    placeFrame();
  }
  function repaint() {
    if (!raf) raf = requestAnimationFrame(paint);
  }

  /** While one stamp moves, everything below and above it is kept as pictures, so only that stamp is redrawn. */
  function freezeAround(id) {
    const n = items.findIndex((it) => it.id === id);
    const picture = (list, op, fill) => {
      const layer = document.createElement('canvas');
      layer.width = SIDE;
      layer.height = SIDE;
      const target = layer.getContext('2d');
      if (fill) { target.fillStyle = PAPER; target.fillRect(0, 0, SIDE, SIDE); }
      list.forEach((it) => paintItem(target, it));
      return { layer, op };
    };
    // Shading darkens what's under it, so it gets its own pictures between the others
    const groups = [];
    items.slice(n + 1).forEach((it) => {
      const op = it.tool === 'shade' ? 'darken' : 'source-over';
      if (groups.at(-1)?.op !== op) groups.push({ op, list: [] });
      groups.at(-1).list.push(it);
    });
    frozen = { id, below: picture(items.slice(0, n), 'source-over', true), above: groups.map((g) => picture(g.list, g.op)) };
  }

  const gripAt = ({ x, y, size, turn }) => {
    const reach = size * 0.55 * Math.SQRT2;
    return {
      x: clamp(x + Math.cos(turn + Math.PI / 4) * reach, 22, SIDE - 22),
      y: clamp(y + Math.sin(turn + Math.PI / 4) * reach, 22, SIDE - 22)
    };
  };

  function placeFrame() {
    const s = mode === 'stamp' && stampOf(picked);
    frame.hidden = !s;
    grip.hidden = !s;
    $$('[data-act]').forEach((b) => { b.disabled = !s; });
    if (!s) return;
    const pct = (v) => `${((v / SIDE) * 100).toFixed(2)}%`;
    const g = gripAt(s);
    Object.assign(frame.style, { left: pct(s.x), top: pct(s.y), width: pct(s.size * 1.1), rotate: `${s.turn}rad` });
    Object.assign(grip.style, { left: pct(g.x), top: pct(g.y) });
  }

  /* ---------------------------------------------------------------- Steps */
  function syncSteps() {
    $('#doodleUndoBtn').disabled = at === 0;
    $('#doodleRedoBtn').disabled = at === steps.length - 1;
    $('#doodleClearBtn').disabled = !items.length;
  }
  function commit(next) {
    items = next;
    steps = steps.slice(0, at + 1).concat([next]).slice(-MAX_STEPS);
    at = steps.length - 1;
    syncSteps();
    repaint();
    if (!press) onChange();
  }
  function stepTo(n) {
    if (stroke || action || n < 0 || n >= steps.length) return;
    at = n;
    press = null;
    items = steps[at];
    if (!stampOf(picked)) picked = null;
    syncSteps();
    repaint();
    onChange();
  }
  const swap = (id, change) => items.map((it) => (it.id === id ? { ...it, ...change } : it));

  /* ---------------------------------------------------------------- Pen */
  const spot = (e) => {
    const box = boxOnScreen(canvas);
    return { x: ((e.clientX - box.left) / box.width) * SIDE, y: ((e.clientY - box.top) / box.width) * SIDE };
  };

  function addPoint(p, time, pressure) {
    const last = stroke.pts.at(-1);
    if (last) {
      const dist = Math.hypot(p.x - last.x, p.y - last.y);
      if (dist < 1.5) return;
      const speed = dist / Math.max(1, time - stroke.time);
      const want = (stroke.width / 2) * (pressure ? 0.35 + pressure * 1.1 : clamp(1.3 - speed * 0.28, 0.38, 1.3));
      p.r = last.r + (want - last.r) * 0.3; // slow is thick, fast is thin, and it never jumps
    } else p.r = (stroke.width / 2) * (stroke.tool === 'brush' ? 0.6 : 1);
    stroke.time = time;
    stroke.pts.push(p);
    const piece = pieceOf(stroke);
    stroke.path.addPath(piece);
    ink(ctx, stroke, piece);
  }

  function startStroke(e) {
    stroke = { id: nextId, tool, width: WIDTHS[tool][weight], pts: [], path: new Path2D(), gap: 0, time: e.timeStamp, finger: e.pointerId };
    nextId += 1;
    if (raf) { cancelAnimationFrame(raf); press = null; paint(); }
    addPoint(spot(e), e.timeStamp);
  }
  function moveStroke(e) {
    const all = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    (all.length ? all : [e]).forEach((ev) => {
      addPoint(spot(ev), ev.timeStamp, e.pointerType === 'pen' ? ev.pressure : 0);
    });
  }
  function endStroke() {
    if (stroke.pts.length > 1) stroke.path.addPath(pieceOf(stroke, true));
    const { id, width, path } = stroke;
    const done = { id, tool: stroke.tool, width, path };
    stroke = null;
    commit([...items, done]);
  }

  /* ---------------------------------------------------------------- Stamps */
  function land(stamp) {
    if (navigator.vibrate) navigator.vibrate(9);
    if (calm()) return;
    press = { id: stamp.id, start: performance.now(), scale: 1.5, alpha: 0.25 };
    canvas.animate([{ transform: 'none' }, { transform: 'scale(.988)' }, { transform: 'none' }], { duration: 170, delay: 110 });
  }
  function newStamp(x, y) {
    const stamp = { id: nextId, kind: armed, x, y, size: STAMP_SIZE, turn: (Math.random() - 0.5) * 0.2, flip: false };
    nextId += 1;
    picked = stamp.id;
    land(stamp);
    return stamp;
  }
  /** The emptiest place on the paper, for a stamp picked from the tray. */
  function freeSpot() {
    const stamps = items.filter((it) => it.kind);
    let best = { x: SIDE / 2, y: SIDE / 2, room: -1 };
    [0.5, 0.2, 0.8].forEach((v) => [0.5, 0.2, 0.8].forEach((h) => {
      const x = h * SIDE;
      const y = v * SIDE;
      const room = Math.min(SIDE, ...stamps.map((s) => Math.hypot(s.x - x, s.y - y) - s.size / 2));
      if (room > best.room + 1) best = { x, y, room };
    }));
    return best;
  }

  const unit = () => SIDE / canvas.clientWidth; // canvas pixels per pixel on screen
  function isOn(s, p) {
    const dx = p.x - s.x;
    const dy = p.y - s.y;
    const reach = Math.max(s.size / 2, 24 * unit());
    return Math.abs(dx * Math.cos(s.turn) + dy * Math.sin(s.turn)) < reach && Math.abs(dy * Math.cos(s.turn) - dx * Math.sin(s.turn)) < reach;
  }
  const isOnGrip = (s, p) => {
    const g = gripAt(s);
    return Math.hypot(g.x - p.x, g.y - p.y) < 26 * unit();
  };
  const stampUnder = (p) => {
    const s = stampOf(picked);
    return s && isOn(s, p) ? s : items.findLast((it) => it.kind && isOn(it, p));
  };

  const spread = () => {
    const [a, b] = [...fingers.values()];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, far: Math.hypot(b.x - a.x, b.y - a.y), angle: Math.atan2(b.y - a.y, b.x - a.x) };
  };
  const steady = (turn) => {
    const quarter = Math.round(turn / (Math.PI / 2)) * (Math.PI / 2);
    return Math.abs(turn - quarter) < 0.07 ? quarter : turn; // straightens up when it's nearly straight
  };

  function startStamp(e) {
    const p = spot(e);
    fingers.set(e.pointerId, p);
    if (fingers.size === 2) {
      // The first finger may have just put a stamp down by accident. The second says it was a pinch.
      if (action?.fresh && e.timeStamp - action.time < 300 && action.before !== null) {
        items = steps[at];
        picked = action.before;
        press = null;
      }
      const s = stampOf(picked);
      if (s) { action = { type: 'pinch', s, start: spread() }; freezeAround(s.id); }
      repaint();
      return;
    }
    if (fingers.size > 2) return;
    const held = stampOf(picked);
    if (held && isOnGrip(held, p)) {
      action = { type: 'spin', s: held, far: Math.hypot(p.x - held.x, p.y - held.y), angle: Math.atan2(p.y - held.y, p.x - held.x) };
    } else {
      const hit = stampUnder(p);
      const before = held ? held.id : null;
      const s = hit || newStamp(p.x, p.y);
      if (!hit) items = [...items, s];
      picked = s.id;
      action = { type: 'move', s, from: p, fresh: !hit, before, time: e.timeStamp };
    }
    freezeAround(action.s.id);
    repaint();
  }

  function moveStamp(e) {
    if (!fingers.has(e.pointerId)) return;
    const p = spot(e);
    fingers.set(e.pointerId, p);
    if (!action) return;
    const { type, s } = action;
    let change = null;
    if (type === 'pinch') {
      if (fingers.size < 2) return;
      const now = spread();
      const { start } = action;
      change = { x: s.x + now.x - start.x, y: s.y + now.y - start.y, size: (s.size * now.far) / Math.max(1, start.far), turn: steady(s.turn + now.angle - start.angle) };
    } else if (type === 'spin') {
      change = {
        size: (s.size * Math.hypot(p.x - s.x, p.y - s.y)) / Math.max(1, action.far),
        turn: steady(s.turn + Math.atan2(p.y - s.y, p.x - s.x) - action.angle)
      };
    } else {
      if (!action.moved && Math.hypot(p.x - action.from.x, p.y - action.from.y) < 5 * unit()) return;
      change = { x: s.x + p.x - action.from.x, y: s.y + p.y - action.from.y };
    }
    action.moved = true;
    if (change.size) change.size = clamp(change.size, 60, 640);
    if (change.x !== undefined) { change.x = clamp(change.x, 0, SIDE); change.y = clamp(change.y, 0, SIDE); }
    items = swap(s.id, change);
    repaint();
  }

  function endStamp(e) {
    if (!fingers.delete(e.pointerId) || !action) return;
    if (action.type === 'pinch' && fingers.size) return; // wait for the other finger too
    const changed = action.moved || action.fresh;
    action = null;
    frozen = null;
    if (changed) commit(items);
    else repaint();
  }

  /** The buttons and the keyboard change the picked stamp a little at a time. */
  const NUDGES = {
    smaller: (s) => ({ size: clamp(s.size / 1.18, 60, 640) }),
    bigger: (s) => ({ size: clamp(s.size * 1.18, 60, 640) }),
    turn: (s) => ({ turn: steady(s.turn + Math.PI / 12) }),
    flip: (s) => ({ flip: !s.flip }),
    left: (s) => ({ x: clamp(s.x - 14, 0, SIDE) }),
    right: (s) => ({ x: clamp(s.x + 14, 0, SIDE) }),
    up: (s) => ({ y: clamp(s.y - 14, 0, SIDE) }),
    down: (s) => ({ y: clamp(s.y + 14, 0, SIDE) })
  };
  function act(name) {
    const s = stampOf(picked);
    if (!s || action) return false;
    if (name === 'remove') {
      picked = null;
      commit(items.filter((it) => it.id !== s.id));
    } else commit(swap(s.id, NUDGES[name](s)));
    return true;
  }

  /* ---------------------------------------------------------------- Buttons */
  function setMode(next) {
    mode = next;
    root.dataset.doing = next;
    markOn('[data-doing]', (b) => b.dataset.doing === next);
    if (next === 'draw') picked = null;
    repaint();
  }
  const markOn = (sel, isOnNow) => $$(sel).forEach((b) => {
    b.classList.toggle('active', isOnNow(b));
    b.setAttribute('aria-pressed', String(isOnNow(b)));
  });

  $('#stampTray').innerHTML = STAMPS.map((s) => `<button type="button" class="stamp-btn" data-stamp-draw="${s.id}" aria-label="${s.name}" title="${s.name}">${stampSvg(s)}</button>`).join('');
  $$('button[data-doing]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.doing)));
  $$('[data-tool]').forEach((b) => b.addEventListener('click', () => { tool = b.dataset.tool; markOn('[data-tool]', (o) => o === b); }));
  $$('[data-weight]').forEach((b) => b.addEventListener('click', () => { weight = Number(b.dataset.weight); markOn('[data-weight]', (o) => o === b); }));
  $$('[data-act]').forEach((b) => b.addEventListener('click', () => act(b.dataset.act)));
  $$('[data-stamp-draw]').forEach((b) => b.addEventListener('click', () => {
    if (action) return;
    armed = b.dataset.stampDraw;
    markOn('[data-stamp-draw]', (o) => o === b);
    const { x, y } = freeSpot();
    commit([...items, newStamp(x, y)]);
  }));
  $('#doodleUndoBtn').addEventListener('click', () => stepTo(at - 1));
  $('#doodleRedoBtn').addEventListener('click', () => stepTo(at + 1));
  $('#doodleClearBtn').addEventListener('click', () => {
    if (!items.length || stroke || action) return;
    picked = null;
    commit([]);
    onClear();
  });

  canvas.addEventListener('pointerdown', (e) => {
    if ((e.pointerType === 'mouse' && e.button !== 0) || stroke) return; // one line at a time
    e.preventDefault();
    try { canvas.setPointerCapture(e.pointerId); } catch { /* the finger is already gone */ }
    if (mode === 'draw') startStroke(e);
    else startStamp(e);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (stroke) {
      if (e.pointerId === stroke.finger) moveStroke(e);
    } else if (fingers.size) moveStamp(e);
    else if (mode === 'stamp' && e.pointerType === 'mouse') {
      const p = spot(e);
      const held = stampOf(picked);
      canvas.style.cursor = held && isOnGrip(held, p) ? 'nwse-resize' : stampUnder(p) ? 'grab' : 'copy';
    } else canvas.style.cursor = '';
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => canvas.addEventListener(type, (e) => {
    if (stroke) {
      if (e.pointerId === stroke.finger) endStroke();
    } else endStamp(e);
  }));
  canvas.addEventListener('contextmenu', (e) => e.preventDefault()); // long press while drawing
  // Otherwise a line counts as a swipe, and the browser ignores a quick tap on Undo right after it
  canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  $('.doodle-desk').addEventListener('keydown', (e) => {
    const name = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', '+': 'bigger', '=': 'bigger', '-': 'smaller', r: 'turn', Delete: 'remove', Backspace: 'remove' }[e.key];
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      stepTo(at + (e.shiftKey ? 1 : -1));
    } else if (name && !e.ctrlKey && !e.metaKey && act(name)) e.preventDefault();
  });

  markOn('[data-tool]', (b) => b.dataset.tool === tool);
  markOn('[data-weight]', (b) => Number(b.dataset.weight) === weight);
  markOn('[data-stamp-draw]', (b) => b.dataset.stampDraw === armed);
  setMode('draw');
  syncSteps();
  cancelAnimationFrame(raf);
  paint();

  return {
    canvas,
    redraw: repaint,
    /** Skips whatever is still moving, so what gets sent is the finished drawing. */
    settle() {
      if (stroke) endStroke();
      press = null;
      cancelAnimationFrame(raf);
      paint();
    },
    /** Something other than white paper. An erased line doesn't count. */
    hasInk() {
      if (!items.length) return false;
      const { data } = ctx.getImageData(0, 0, SIDE, SIDE);
      for (let i = 0; i < data.length; i += 8) if (data[i] < 200) return true;
      return false;
    },
    destroy: () => cancelAnimationFrame(raf)
  };
}
