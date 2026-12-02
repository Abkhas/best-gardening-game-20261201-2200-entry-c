// main.js — the game loop and the day's end.
// One job: own the canvas, the frame loop, and the ?shot= stills.

import { SAVE } from './save.js';
import { drawGarden, VIEW } from './render.js';
import { drawHud } from './hud.js';
import { attachInput } from './input.js';
import { sceneForShot, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW.W * dpr;
  canvas.height = VIEW.H * dpr;
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

const { shot } = shotFromUrl();
const scene = sceneForShot(shot);
const isStill = new URLSearchParams(window.location.search).has('shot');

function draw(t) {
  ctx.clearRect(0, 0, VIEW.W, VIEW.H);
  drawGarden(ctx, SAVE, { ...scene, t });
  drawHud(ctx, SAVE, scene);
}

function announce(msg) {
  if (status) status.textContent = msg;
}

attachInput(canvas, SAVE, announce);

// Debug handle for automated playtests (read-only state peek, no gameplay effect).
window.__allotment = { SAVE, sceneForShot };

fitCanvas();
window.addEventListener('resize', fitCanvas);

if (isStill) {
  // Stills render once, at the preset's fixed time — byte-stable for screenshots.
  draw(scene.t);
  document.title = `Allotment Row — ${shot}`;
} else {
  let start = null;
  function frame(ts) {
    if (start === null) start = ts;
    draw((ts - start) / 1000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
