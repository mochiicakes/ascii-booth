import "./style.css";
import { cameraErrorMessage, startCamera } from "./camera";
import { savePhoto } from "./capture";
import { Scene } from "./scene";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const canvas = $<HTMLCanvasElement>("stage");
const intro = $("intro");
const startButton = $<HTMLButtonElement>("start");
const captureButton = $<HTMLButtonElement>("capture");
const status = $("status");

const ctx = canvas.getContext("2d");
if (!ctx) throw new Error("2D canvas not supported");

const scene = new Scene();
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let video: HTMLVideoElement | null = null;

function resize() {
  const dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  scene.resize(innerWidth, innerHeight);
}

let last = performance.now();
let time = 0;
function frame(now: number) {
  // clamp so fish don't jump after the tab was in the background
  let dt = Math.min(0.05, (now - last) / 1000);
  if (reducedMotion.matches) dt *= 0.35;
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
  } catch (err) {
    status.textContent = cameraErrorMessage(err);
    startButton.disabled = false;
  }
});

async function capture() {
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
addEventListener("keydown", (e) => {
  // a focused button already handles Space itself
  if (e.code !== "Space" || document.activeElement instanceof HTMLButtonElement) return;
  e.preventDefault();
  void capture();
});

addEventListener("resize", resize);
resize();
requestAnimationFrame(frame);
