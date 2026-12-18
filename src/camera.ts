export function cameraErrorMessage(error: unknown): string {
  const name = error instanceof Error ? error.name : "";
  switch (name) {
    case "NotAllowedError":
    case "SecurityError":
      return "Camera access was blocked. Allow the camera in your browser's site settings, then try again.";
    case "NotFoundError":
    case "OverconstrainedError":
      return "No camera was found. Connect a camera and try again.";
    case "NotReadableError":
      return "The camera is busy. Close other apps that use it and try again.";
    case "InsecureContext":
      return "The camera only works on a secure (https) page.";
    default:
      return "The camera could not start. Reload the page and try again.";
  }
}

export async function startCamera(): Promise<HTMLVideoElement> {
  // mediaDevices is undefined on plain http
  if (!navigator.mediaDevices?.getUserMedia) {
    const error = new Error("Camera API unavailable");
    error.name = "InsecureContext";
    throw error;
  }
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: "user", width: { ideal: 1920 }, height: { ideal: 1080 } },
  });
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.srcObject = stream;
  await video.play();
  return video;
}
