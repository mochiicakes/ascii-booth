import "./style.css";

const canvas = document.querySelector<HTMLCanvasElement>("#stage");
if (!canvas?.getContext("2d")) {
  throw new Error("Missing #stage canvas or 2D canvas support");
}
