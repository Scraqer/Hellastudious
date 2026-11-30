import './style.css';
import { baseRoom } from './data/rooms/baseRoom.js';
import { Camera } from './engine/camera.js';
import { RoomRenderer } from './engine/renderer.js';
import { CatSimulation } from './engine/catLogic.js';
import { loadState, saveState } from './core/storage.js';
import { StudyTimer } from './core/timer.js';
import { UIManager } from './ui/uiManager.js';

const canvas = document.getElementById('room-canvas');
const resetBtn = document.getElementById('reset-cam-btn');
const ctx = canvas.getContext('2d');

let viewW = 0;
let viewH = 0;
let dpr = window.devicePixelRatio || 1;

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  viewW = rect.width || window.innerWidth;
  viewH = rect.height || window.innerHeight - 64;
  dpr = window.devicePixelRatio || 1;
  canvas.width = viewW * dpr;
  canvas.height = viewH * dpr;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const camera = new Camera(canvas, (resetFn) => {
  resetBtn.addEventListener('click', resetFn);
});

const renderer = new RoomRenderer(ctx);
const catSim = new CatSimulation();

const savedState = loadState();
catSim.syncWithInventory(savedState.inventory, savedState.accessories, baseRoom);

let ui = null;

const timer = new StudyTimer(
  savedState,
  (timerData) => {
    if (ui) ui.updateTimerUI(timerData);
  },
  (earnedCoins) => {
    if (ui) ui.addPawCoins(earnedCoins);
  }
);

ui = new UIManager(
  timer,
  savedState,
  (partialState) => {
    const current = loadState();
    saveState({ ...current, ...partialState });
  },
  () => resizeCanvas(),
  (updatedInventory, updatedAccessories) => {
    catSim.syncWithInventory(updatedInventory, updatedAccessories, baseRoom);
  }
);

timer.tick();

let lastFrameTime = performance.now();

function loop(now) {
  const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
  lastFrameTime = now;

  catSim.update(dt, baseRoom);
  renderer.render(baseRoom, catSim.activeCats, camera, viewW, viewH, dpr);

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);