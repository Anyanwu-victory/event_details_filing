/** All placement values below are measured on the supplied 1800 × 2250 PNG. */
export const flyerConfig = {
  imagePath: "/christmas-flyer.png",
  source: { width: 1800, height: 2250 },
  output: { width: 1638, height: 2048 },
  preview: { width: 800, height: 1000 },
  photo: { centerX: 900, centerY: 1525, radius: 336 },
  name: { x: 127, y: 1455, width: 424, height: 135, insetX: 24, maxFontSize: 56, minFontSize: 12 },
} as const;
