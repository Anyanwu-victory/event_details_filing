# Christmas flyer personalizer

A single-page Next.js app that draws the supplied Christmas Carol Concert PNG, a center-cropped circular photo, and a fitted name onto an HTML Canvas. Uploads stay in the browser. The downloaded file contains only the flyer.

## Run locally

Requires Node.js 20.9 or newer and a connection to the npm registry for the first install.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

For a production build:

```bash
npm run build
npm start
```

## Image and coordinates

The supplied image was `Images/1CHRISMAS.png`. An identical copy is served from `public/christmas-flyer.png`; the source file is not modified. The supplied file measures **1800 × 2250**, despite the 1638 × 2048 dimensions in the brief. The app measures positions against the actual 1800 × 2250 image and exports the requested **1638 × 2048** PNG.

Edit [`lib/flyer-config.ts`](lib/flyer-config.ts) to fine-tune placement. `photo.centerX`, `photo.centerY`, and `photo.radius` describe the red circle in source-image pixels. `name.x`, `name.y`, `name.width`, and `name.height` describe the red rounded bar in source-image pixels. `name.insetX` keeps text away from the rounded ends. The renderer scales these values for preview and download automatically.

The preview uses the supplied image's exact 4:5 aspect ratio. The requested export size differs from that ratio by less than one pixel across the width; the renderer scales source coordinates proportionally along each axis to meet the exact requested dimensions.
