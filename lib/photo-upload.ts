const acceptedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export function validatePhoto(file: File): string | null {
  if (!acceptedTypes.has(file.type)) return "Please choose a JPG, PNG, or WebP image.";
  if (file.size === 0) return "This image is empty. Please choose another photo.";
  return null;
}

export function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("The image could not be opened. Please try another photo."));
    image.src = source;
  });
}

export function safeFilename(name: string): string {
  const slug = name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  return `christmas-flyer-${slug || "personalized"}.png`;
}
