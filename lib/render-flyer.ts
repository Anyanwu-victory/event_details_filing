import { flyerConfig } from "@/lib/flyer-config";

export type FlyerRenderOptions = {
  canvas: HTMLCanvasElement;
  background: HTMLImageElement;
  name: string;
  photo: HTMLImageElement | null;
  width: number;
  height: number;
};

export function renderFlyer({ canvas, background, name, photo, width, height }: FlyerRenderOptions): void {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable in this browser.");
  canvas.width = width;
  canvas.height = height;
  const scaleX = width / flyerConfig.source.width;
  const scaleY = height / flyerConfig.source.height;
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(background, 0, 0, width, height);

  if (photo) {
    const { centerX, centerY, radius } = flyerConfig.photo;
    const diameter = radius * 2;
    const crop = Math.min(photo.naturalWidth, photo.naturalHeight);
    const sourceX = (photo.naturalWidth - crop) / 2;
    const sourceY = (photo.naturalHeight - crop) / 2;
    context.save();
    context.beginPath();
    context.ellipse(centerX * scaleX, centerY * scaleY, radius * scaleX, radius * scaleY, 0, 0, Math.PI * 2);
    context.clip();
    context.drawImage(photo, sourceX, sourceY, crop, crop,
      (centerX - radius) * scaleX, (centerY - radius) * scaleY, diameter * scaleX, diameter * scaleY);
    context.restore();
  }

  const label = name.trim().replace(/\s+/g, " ");
  if (label) {
    const box = flyerConfig.name;
    const availableWidth = box.width - box.insetX * 2;
    let fontSize = box.maxFontSize;
    context.textAlign = "center";
    context.textBaseline = "middle";
    while (fontSize > box.minFontSize) {
      context.font = `700 ${fontSize}px Georgia, 'Times New Roman', serif`;
      if (context.measureText(label).width <= availableWidth) break;
      fontSize -= 1;
    }
    // Very long names can require a smaller size than the normal design minimum.
    while (fontSize > 1 && context.measureText(label).width > availableWidth) {
      fontSize -= 1;
      context.font = `700 ${fontSize}px Georgia, 'Times New Roman', serif`;
    }
    context.save();
    context.beginPath();
    context.rect(box.x * scaleX, box.y * scaleY, box.width * scaleX, box.height * scaleY);
    context.clip();
    context.fillStyle = "#fff";
    context.font = `700 ${fontSize * scaleY}px Georgia, 'Times New Roman', serif`;
    context.fillText(label, (box.x + box.width / 2) * scaleX, (box.y + box.height / 2 + 2) * scaleY);
    context.restore();
  }
}
