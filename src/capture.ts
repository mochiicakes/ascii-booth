/** File name for a saved photo, from local time: ascii-booth-2026-12-13-041900.png */
export function photoFileName(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const time = `${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
  return `ascii-booth-${day}-${time}.png`;
}

/**
 * Saves the canvas as a PNG download on this device.
 * Nothing is uploaded or kept in the browser after the download starts.
 */
export function savePhoto(canvas: HTMLCanvasElement, date = new Date()): Promise<void> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Could not create the image"));
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = photoFileName(date);
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      resolve();
    }, "image/png");
  });
}
