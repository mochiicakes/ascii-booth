import "./style.css";
import { cameraErrorMessage, startCamera } from "./camera";
import { savePhoto } from "./capture";
import { Scene } from "./scene";

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing #${id}`);
  return el as T;
}

const canvas = byId<HTMLCanvasElement>("stage");
const intro = byId<HTMLElement>("intro");
const startButton = byId<HTMLButtonElement>("start");
const captureButton = byId<HTMLButtonElement>("capture");
const status = byId<HTMLElement>("status");

const ctx = canvas.getContext("2d");
if (!ctx) throw new Error("2D canvas not supported");

const scene = new Scene();
let video: HTMLVideoElement | null = null;

// Slower swimming for people who ask for less motion.
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const speed = () => (reducedMotion.matches ? 0.35 : 1);

function resize(): void {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  scene.resize(width, height);
}

let last = performance.now();
let time = 0;
function frame(now: number): void {
  // Cap the step so a background tab doesn't make fish jump when it returns.
  const dt = Math.min(0.05, (now - last) / 1000) * speed();
  last = now;
  time += dt;
  scene.update(dt);
  if (ctx) scene.draw(ctx, video, time);
  requestAnimationFrame(frame);
}

startButton.addEventListener("click", async () => {
  startButton.disabled = true;
  status.textContent = "Starting camera...";
  try {
    video = await startCamera();
    intro.hidden = true;
    captureButton.hidden = false;
    captureButton.focus();
    status.textContent = "";
  } catch (error) {
    status.textContent = cameraErrorMessage(error);
    startButton.disabled = false;
  }
});

async function capture(): Promise<void> {
  if (captureButton.hidden || captureButton.disabled) return;
  captureButton.disabled = true;
  try {
    await savePhoto(canvas);
    status.textContent = "Photo saved to your downloads.";
  } catch {
    status.textContent = "The photo could not be saved. Try again.";
  } finally {
    captureButton.disabled = false;
  }
}

captureButton.addEventListener("click", capture);
window.addEventListener("keydown", (event) => {
  // Space takes a photo, unless a button already has focus (it handles Space itself).
  if (event.code === "Space" && !(document.activeElement instanceof HTMLButtonElement)) {
    event.preventDefault();
    void capture();
  }
});

window.addEventListener("resize", resize);
resize();
requestAnimationFrame(frame);
