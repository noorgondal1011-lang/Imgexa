"use client";

import { useEffect, useRef, useState } from "react";

const info: Record<string, [string, string, string]> = {
  "background-remover": ["Background Remover", "Cut out the background, then add a new colour.", "image/png"],
  "png-to-jpg": ["PNG to JPG Converter", "Convert PNG images into JPG.", "image/jpeg"],
  "jpg-to-png": ["JPG to PNG Converter", "Convert JPG images into PNG.", "image/png"],
  "image-compressor": ["Image Compressor", "Make image files smaller.", "image/webp"],
  "image-resizer": ["Image Resizer", "Resize by pixels, percentage or preset.", ""],
  "webp-converter": ["Convert to WebP", "Turn images into smaller WebP files.", "image/webp"],
  "rotate-flip": ["Rotate and Flip", "Rotate or mirror your images.", ""],
  "black-and-white": ["Black and White", "Turn colour photos into black and white.", ""],
};

const start = (slug: string) => ({
  format: info[slug][2], quality: 80, scale: 100, width: 0, height: 0,
  angle: 0, flipX: false, flipY: false, brightness: 100, contrast: 100, saturate: 100,
  gray: slug === "black-and-white" ? 100 : 0, sepia: 0, text: "", bg: "#ffffff", fill: false,
});
type Settings = ReturnType<typeof start>;
type Item = { name: string; url: string; size: number; before: number; dims: string; original: string };

async function render(file: File, s: Settings, source: File = file): Promise<Item> {
  const img = await createImageBitmap(file);
  let w = Math.round((img.width * s.scale) / 100);
  let h = Math.round((img.height * s.scale) / 100);
  if (s.width || s.height) {
    w = s.width || Math.round((img.width * s.height) / img.height);
    h = s.height || Math.round((img.height * s.width) / img.width);
  }
  const side = s.angle % 180 !== 0;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, side ? h : w);
  canvas.height = Math.max(1, side ? w : h);
  const c = canvas.getContext("2d")!;
  const type = s.format || (["image/jpeg", "image/webp"].includes(file.type) ? file.type : "image/png");
  if (type === "image/jpeg" || s.fill) { c.fillStyle = s.bg; c.fillRect(0, 0, canvas.width, canvas.height); }
  c.save();
  c.filter = `brightness(${s.brightness}%) contrast(${s.contrast}%) saturate(${s.saturate}%) grayscale(${s.gray}%) sepia(${s.sepia}%)`;
  c.translate(canvas.width / 2, canvas.height / 2);
  c.scale(s.flipX ? -1 : 1, s.flipY ? -1 : 1);
  c.rotate((s.angle * Math.PI) / 180);
  c.drawImage(img, -w / 2, -h / 2, w, h);
  c.restore();
  if (s.text) {
    const size = Math.max(14, canvas.width / 24);
    c.font = `600 ${size}px sans-serif`;
    c.textAlign = "right";
    c.fillStyle = "rgba(255,255,255,.85)";
    c.shadowColor = "rgba(0,0,0,.6)";
    c.shadowBlur = 6;
    c.fillText(s.text, canvas.width - size / 2, canvas.height - size / 2);
  }
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, type, s.quality / 100));
  if (!blob) throw new Error("Export failed");
  const ext = blob.type === "image/jpeg" ? "jpg" : blob.type.split("/")[1];
  return {
    name: `${file.name.replace(/\.[^.]+$/, "")}-imgexa.${ext}`,
    url: URL.createObjectURL(blob), original: URL.createObjectURL(source),
    size: blob.size, before: source.size, dims: `${canvas.width} × ${canvas.height}`,
  };
}

const kb = (n: number) => (n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(2)} MB`);

export default function QuickTool({ slug }: { slug: string }) {
  const [files, setFiles] = useState<File[]>([]);
  const [s, setS] = useState(() => start(slug));
  const [items, setItems] = useState<Item[]>([]);
  const [active, setActive] = useState(0);
  const [original, setOriginal] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const cuts = useRef(new Map<File, Promise<File>>());

  // Each photo is sent to the server only once, so editing does not use more credits
  function cutout(f: File) {
    let job = cuts.current.get(f);
    if (!job) {
      job = (async () => {
        const body = new FormData();
        body.append("image", f);
        const res = await fetch("/api/remove-background", { method: "POST", body });
        if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? "Background removal failed.");
        return new File([await res.blob()], f.name, { type: "image/png" });
      })();
      cuts.current.set(f, job);
      job.catch(() => cuts.current.delete(f));
    }
    return job;
  }
  const set = (p: Partial<Settings>) => setS((old) => ({ ...old, ...p }));

  function add(list: FileList | null) {
    const good = Array.from(list ?? []).filter((f) => f.type.startsWith("image/"));
    if (good.length) setFiles((old) => [...old, ...good]);
  }

  useEffect(() => {
    const paste = (e: ClipboardEvent) => add(e.clipboardData?.files ?? null);
    window.addEventListener("paste", paste);
    return () => window.removeEventListener("paste", paste);
  }, []);

  useEffect(() => {
    let stale = false;
    const timer = setTimeout(async () => {
      setBusy(files.length > 0);
      try {
        const out: Item[] = [];
        for (const f of files) {
          if (stale) return;
          out.push(await render(slug === "background-remover" ? await cutout(f) : f, s, f));
        }
        if (!stale) { setItems(out); setError(""); setBusy(false); }
      } catch (e) {
        if (!stale) { setItems([]); setFiles([]); setBusy(false); setError(e instanceof Error ? e.message : "An image could not be processed."); }
      }
    }, 250);
    return () => { stale = true; clearTimeout(timer); };
  }, [files, s, slug]);

  function download(list: Item[]) {
    list.forEach((item, i) => setTimeout(() => {
      const a = document.createElement("a");
      a.href = item.url; a.download = item.name; a.click();
    }, i * 300));
  }

  const slider = (label: string, key: "quality" | "scale" | "brightness" | "contrast" | "saturate" | "gray" | "sepia", min: number, max: number) => (
    <label key={key}>{label}: {s[key]}%
      <input type="range" min={min} max={max} value={s[key]} onChange={(e) => set({ [key]: Number(e.target.value), ...(key === "scale" ? { width: 0, height: 0 } : {}) })} />
    </label>
  );
  const current = items[Math.min(active, items.length - 1)];

  return (
    <section className="quick-tool">
      <div className="container">
        <h1>{info[slug][0]}</h1>
        <p>{info[slug][1]}</p>
        <label className="studio-drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); add(e.dataTransfer.files); }}>
          <strong>＋ Add images</strong>
          <span>Tap, drag and drop, or paste. You can pick many at once.</span>
          <input type="file" multiple accept="image/*" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
        </label>
        {busy && <p role="status">Processing your images…</p>}
        {error && <p role="alert">{error}</p>}
        {current && (
          <div className="studio">
            <div className="studio-card">
              <img className="studio-preview" src={original ? current.original : current.url} alt="Preview" />
              <p>{current.dims}, {kb(current.before)} → {kb(current.size)}</p>
              <button className="chip" onClick={() => setOriginal(!original)}>{original ? "Show result" : "Show original"}</button>
              <div className="thumbs">
                {items.map((item, i) => <button key={item.url} onClick={() => setActive(i)} aria-label={item.name}><img src={item.url} alt="" /></button>)}
              </div>
            </div>
            <div className="studio-card studio-panel">
              <label>Format
                <select value={s.format} onChange={(e) => set({ format: e.target.value })}>
                  <option value="">Same as original</option><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option>
                </select>
              </label>
              {slider("Quality (JPG and WebP)", "quality", 10, 100)}
              {slider("Size", "scale", 10, 200)}
              <div className="row">
                <label>Width<input type="number" min="0" max="8000" placeholder="Auto" value={s.width || ""} onChange={(e) => set({ width: Number(e.target.value) })} /></label>
                <label>Height<input type="number" min="0" max="8000" placeholder="Auto" value={s.height || ""} onChange={(e) => set({ height: Number(e.target.value) })} /></label>
              </div>
              <div className="row">
                {([["Post", 1080, 1080], ["Story", 1080, 1920], ["YouTube", 1280, 720], ["Full HD", 1920, 1080]] as const).map(([n, w, h]) => <button className="chip" key={n} onClick={() => set({ width: w, height: h })}>{n}</button>)}
              </div>
              <div className="row">
                <button className="chip" onClick={() => set({ angle: (s.angle + 90) % 360 })}>Rotate</button>
                <button className="chip" onClick={() => set({ flipX: !s.flipX })}>Flip ↔</button>
                <button className="chip" onClick={() => set({ flipY: !s.flipY })}>Flip ↕</button>
              </div>
              <details>
                <summary>Filters, watermark and background</summary>
                {slider("Brightness", "brightness", 50, 150)}
                {slider("Contrast", "contrast", 50, 150)}
                {slider("Saturation", "saturate", 0, 200)}
                {slider("Black and white", "gray", 0, 100)}
                {slider("Sepia", "sepia", 0, 100)}
                <label>Watermark text<input value={s.text} onChange={(e) => set({ text: e.target.value })} /></label>
                <label><span><input type="checkbox" style={{ width: "auto" }} checked={s.fill} onChange={(e) => set({ fill: e.target.checked })} /> Fill transparent background</span></label>
                <label>Background colour<input type="color" value={s.bg} onChange={(e) => set({ bg: e.target.value })} /></label>
              </details>
              <button className="main-btn" onClick={() => download([current])}>Download this image</button>
              {items.length > 1 && <button className="main-btn" onClick={() => download(items)}>Download all ({items.length})</button>}
              <div className="row">
                <button className="chip" onClick={() => setS(start(slug))}>Reset settings</button>
                <button className="chip" onClick={() => { setFiles([]); setItems([]); setActive(0); }}>Clear images</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
