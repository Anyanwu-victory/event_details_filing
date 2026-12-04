"use client";

import { ChangeEvent, useEffect, useRef, useState } from "react";
import { FlyerPreview } from "@/components/FlyerPreview";
import { flyerConfig } from "@/lib/flyer-config";
import { loadImage, safeFilename, validatePhoto } from "@/lib/photo-upload";
import { renderFlyer } from "@/lib/render-flyer";

export function FlyerPersonalizer() {
  const [background, setBackground] = useState<HTMLImageElement | null>(null);
  const [name, setName] = useState("");
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [photoName, setPhotoName] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const photoUrlRef = useRef<string | null>(null);
  const uploadVersion = useRef(0);

  useEffect(() => {
    let active = true;
    loadImage(flyerConfig.imagePath).then((image) => {
      if (active) setBackground(image);
    }).catch(() => {
      if (active) setError("The flyer image could not be loaded. Please refresh the page.");
    });
    return () => { active = false; };
  }, []);

  useEffect(() => () => {
    uploadVersion.current += 1;
    if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
  }, []);

  async function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    setSuccess("");
    const validationError = validatePhoto(file);
    if (validationError) {
      setError(validationError);
      event.target.value = "";
      return;
    }

    const version = ++uploadVersion.current;
    const url = URL.createObjectURL(file);
    try {
      const image = await loadImage(url);
      if (version !== uploadVersion.current) { URL.revokeObjectURL(url); return; }
      if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
      photoUrlRef.current = url;
      setPhoto(image);
      setPhotoName(file.name);
    } catch {
      URL.revokeObjectURL(url);
      if (version === uploadVersion.current) setError("This photo could not be opened. Please choose another JPG, PNG, or WebP image.");
    }
    event.target.value = "";
  }

  function reset() {
    uploadVersion.current += 1;
    if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
    photoUrlRef.current = null;
    setName("");
    setPhoto(null);
    setPhotoName("");
    setError("");
    setSuccess("");
    if (inputRef.current) inputRef.current.value = "";
  }

  async function download() {
    setError("");
    setSuccess("");
    if (!name.trim() || !photo) {
      setError(!name.trim() && !photo ? "Enter your name and upload a photo to download your flyer."
        : !name.trim() ? "Enter your name to download your flyer." : "Upload a photo to download your flyer.");
      return;
    }
    if (!background) { setError("The flyer is still loading. Please try again in a moment."); return; }
    setLoading(true);
    try {
      // Yield to the browser so the loading state can appear before full-size rendering.
      await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
      const canvas = document.createElement("canvas");
      renderFlyer({ canvas, background, name, photo,
        width: flyerConfig.output.width, height: flyerConfig.output.height });
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((value) => value ? resolve(value) : reject(new Error("PNG export failed.")), "image/png"));
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = safeFilename(name);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      canvas.width = 0;
      canvas.height = 0;
      setSuccess("Your personalized flyer download has started.");
    } catch {
      setError("The flyer could not be generated. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f5f0] text-[#27382f]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <header className="mx-auto mb-8 max-w-2xl text-center sm:mb-12">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#d8e4d7] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[.2em] text-[#286248]">
            <span aria-hidden="true">✦</span> Christmas Carol Concert <span aria-hidden="true">✦</span>
          </span>
          <h1 className="font-serif text-4xl font-bold leading-tight tracking-tight text-[#173f30] sm:text-5xl">Personalize Your Christmas Flyer</h1>
          <p className="mt-4 text-base leading-relaxed text-[#5e6b61] sm:text-lg">Add your name and photo, preview your flyer, and download a copy to share.</p>
        </header>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(330px,420px)] lg:gap-12">
          <section aria-labelledby="preview-heading" className="mx-auto w-full max-w-[620px]">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 id="preview-heading" className="font-serif text-xl font-bold text-[#173f30]">Your flyer preview</h2>
              <span className="rounded-full bg-[#e4eee5] px-3 py-1 text-xs font-medium text-[#286248]">Updates as you edit</span>
            </div>
            <FlyerPreview background={background} name={name} photo={photo} />
          </section>

          <section aria-labelledby="form-heading" className="rounded-3xl border border-[#e5e4da] bg-white p-6 shadow-[0_15px_45px_rgba(36,52,40,.07)] sm:p-8 lg:sticky lg:top-8">
            <span className="mb-3 block text-xs font-bold uppercase tracking-[.18em] text-[#b44236]">Make it yours</span>
            <h2 id="form-heading" className="font-serif text-3xl font-bold text-[#173f30]">A little Christmas magic</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#66736a]">Your photo stays on your device. Only your finished flyer is downloaded.</p>
            <div className="mt-8 space-y-6">
              <div>
                <label htmlFor="flyer-name" className="mb-2 block text-sm font-semibold">Your name <span className="text-[#b44236]">*</span></label>
                <input id="flyer-name" type="text" autoComplete="name" maxLength={80} value={name}
                  onChange={(event) => { setName(event.target.value); setError(""); setSuccess(""); }}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-[#ccd6cb] bg-[#fbfcfa] px-4 py-3 text-base text-[#173f30] outline-none transition focus:border-[#286248] focus:ring-2 focus:ring-[#286248]/20" />
                <p className="mt-2 text-xs text-[#78837a]">Your name appears in the red name bar.</p>
              </div>
              <div>
                <label htmlFor="flyer-photo" className="mb-2 block text-sm font-semibold">Your photo <span className="text-[#b44236]">*</span></label>
                <input ref={inputRef} id="flyer-photo" type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                  onChange={handlePhotoChange}
                  className="block w-full cursor-pointer rounded-xl border border-[#ccd6cb] bg-[#fbfcfa] p-2 text-sm text-[#5e6b61] file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#e6f0e8] file:px-3 file:py-2 file:font-semibold file:text-[#286248]" />
                <p className="mt-2 break-all text-xs text-[#78837a]">{photoName ? `Selected: ${photoName}` : "JPG, PNG, or WebP. Your photo is cropped to fit the circle."}</p>
              </div>
              {error && <p role="alert" className="rounded-xl border border-[#e8c6c2] bg-[#fff4f2] px-4 py-3 text-sm text-[#9c2d27]">{error}</p>}
              {success && <p role="status" className="rounded-xl border border-[#c5dfcb] bg-[#f0f9f1] px-4 py-3 text-sm text-[#27613c]">{success}</p>}
              <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                <button type="button" onClick={download} disabled={loading || !background}
                  className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#ad302c] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#902622] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ad302c] disabled:cursor-not-allowed disabled:opacity-60">
                  {loading ? "Creating your flyer…" : "Download my flyer"}
                </button>
                <button type="button" onClick={reset} disabled={loading}
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#ccd6cb] px-5 py-3 text-sm font-semibold text-[#286248] transition hover:bg-[#f2f7f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#286248] disabled:opacity-60">Reset</button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
