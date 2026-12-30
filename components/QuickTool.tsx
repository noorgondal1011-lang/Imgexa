"use client";

import { useEffect, useState } from "react";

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
const MAX = 8000;
const UNAVAILABLE = "Background Remover is temporarily unavailable. Please try again later.";

const start = (slug: string) => ({
  format: info[slug][2], quality: 80, scale: 100, width: 0, height: 0, mode: "inside",
  angle: 0, flipX: false, flipY: false, brightness: 100, contrast: 100, saturate: 100,
  gray: slug === "black-and-white" ? 100 : 0, sepia: 0, text: "", bg: "#ffffff", fill: false,
});
type Settings = ReturnType<typeof start>;
type Entry = { id: number; file: File; thumb: string };
type Result = { blob: Blob; name: string; dims: string; note: string };

// Kept outside the component so images survive switching between tools
let kept: Entry[] = [];
let nextId = 1;
const cuts = new WeakMap<File, Promise<File>>();

const toBlob = (c: HTMLCanvasElement, type: string, q: number) =>
  new Promise<Blob>((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error("This size is too large for your browser."))), type, q));

async function shrink(f: File) {
  const img = await createImageBitmap(f);
  if (f.size < 4_000_000 && Math.max(img.width, img.height) <= 2500) return f;
  const c = document.createElement("canvas");
  // Keep reducing until the upload is safely under Vercel's limit
  for (let side = 2500; ; side = Math.round(side * 0.8)) {
    const r = Math.min(1, side / Math.max(img.width, img.height));
    c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    const blob = await toBlob(c, "image/jpeg", 0.85);
    if (blob.size < 4_000_000 || side < 800) return new File([blob], f.name, { type: "image/jpeg" });
  }
}

function cutout(f: File) {
  let job = cuts.get(f);
  if (!job) {
    job = (async () => {
      const body = new FormData();
      body.append("image", await shrink(f));
      const res = await fetch("/api/remove-background", { method: "POST", body }).catch(() => null);
      if (!res?.ok) throw new Error(UNAVAILABLE);
      return new File([await res.blob()], f.name, { type: "image/png" });
    })();
    cuts.set(f, job);
    job.catch(() => cuts.delete(f));
  }
  return job;
}

async function render(source: File, s: Settings, slug: string): Promise<Result> {
  const file = slug === "background-remover" ? await cutout(source) : source;
  const img = await createImageBitmap(file);
  const side = s.angle % 180 !== 0;
  const rw = side ? img.height : img.width;
  const rh = side ? img.width : img.height;
  let w = (rw * s.scale) / 100, h = (rh * s.scale) / 100;
  if (s.width && s.height) {
    const r = Math.min(s.width / rw, s.height / rh);
    [w, h] = s.mode === "inside" ? [rw * r, rh * r] : [s.width, s.height];
  } else if (s.width) [w, h] = [s.width, (rh * s.width) / rw];
  else if (s.height) [w, h] = [(rw * s.height) / rh, s.height];
  const limit = Math.min(1, MAX / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * limit)); c.height = Math.max(1, Math.round(h * limit));
  const x = c.getContext("2d")!;
  const same = ["image/jpeg", "image/webp"].includes(file.type) ? file.type : "image/png";
  const type = s.format || same;
  if (type === "image/jpeg" || s.fill) { x.fillStyle = s.bg; x.fillRect(0, 0, c.width, c.height); }
  let sx = c.width / rw, sy = c.height / rh;
  if (s.mode === "crop") sx = sy = Math.max(sx, sy);
  if (s.mode === "fit") sx = sy = Math.min(sx, sy);
  x.save();
  x.translate(c.width / 2, c.height / 2);
  x.scale(s.flipX ? -sx : sx, s.flipY ? -sy : sy);
  x.rotate((s.angle * Math.PI) / 180);
  x.filter = `brightness(${s.brightness}%) contrast(${s.contrast}%) saturate(${s.saturate}%) grayscale(${s.gray}%) sepia(${s.sepia}%)`;
  x.drawImage(img, -img.width / 2, -img.height / 2);
  x.restore();
  if (s.text) {
    const size = Math.max(14, c.width / 24);
    x.font = `600 ${size}px sans-serif`;
    x.textAlign = "right"; x.fillStyle = "rgba(255,255,255,.85)";
    x.shadowColor = "rgba(0,0,0,.6)"; x.shadowBlur = 6;
    x.fillText(s.text, c.width - size / 2, c.height - size / 2);
  }
  let blob = await toBlob(c, type, s.quality / 100);
  let note = "";
  const base = source.name.replace(/\.[^.]+$/, "");
  let name = `${base}-imgexa.${blob.type === "image/jpeg" ? "jpg" : blob.type.split("/")[1]}`;
  if (blob.size >= source.size) {
    const d = start(slug);
    const untouched = (Object.keys(d) as (keyof Settings)[]).every((k) => k === "quality" || k === "format" || s[k] === d[k]);
    if (slug === "image-compressor" && untouched) {
      blob = source; name = source.name;
      note = "Already well compressed, so your original file is kept.";
    } else note = "Note: this result is larger than your original.";
  }
  return { blob, name, dims: `${c.width} × ${c.height}`, note };
}

async function check(f: File) {
  if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(f.type)) return "unsupported type (use JPG, PNG, WebP or GIF)";
  if (f.type !== "image/jpeg") {
    const text = new TextDecoder("latin1").decode(await f.arrayBuffer());
    const animated = f.type === "image/gif" ? text.split("\x21\xF9\x04").length > 2 : f.type === "image/png" ? text.includes("acTL") : text.includes("ANIM");
    if (animated) return "animated images are not supported";
  }
  try { await createImageBitmap(f); return ""; } catch { return "file is damaged or unreadable"; }
}

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

const kb = (n: number) => (n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(2)} MB`);

export default function QuickTool({ slug }: { slug: string }) {
  const [entries, setEntries] = useState<Entry[]>(() => kept);
  const [s, setS] = useState(() => start(slug));
  const [activeId, setActiveId] = useState(0);
  const [done, setDone] = useState<{ key: string; result?: Result; url?: string; error?: string }>({ key: "" });
  const [original, setOriginal] = useState(false);
  const [rejected, setRejected] = useState<string[]>([]);
  const [progress, setProgress] = useState("");
  const set = (p: Partial<Settings>) => setS((old) => ({ ...old, ...p }));
  const active = entries.find((e) => e.id === activeId) ?? entries[0];
  const key = active ? `${active.id}:${JSON.stringify(s)}` : "";
  const ready = key !== "" && done.key === key && !!done.result;
  const update = (next: Entry[]) => { kept = next; setEntries(next); };

  async function add(list: File[]) {
    const bad: string[] = [];
    for (const file of list) {
      const problem = await check(file);
      if (problem) bad.push(`${file.name}: ${problem}`);
      else update([...kept, { id: nextId++, file, thumb: URL.createObjectURL(file) }]);
    }
    setRejected(bad);
  }
  function remove(list: Entry[]) {
    list.forEach((e) => URL.revokeObjectURL(e.thumb));
    update(kept.filter((e) => !list.includes(e)));
  }

  useEffect(() => {
    const paste = (e: ClipboardEvent) => add(Array.from(e.clipboardData?.files ?? []));
    window.addEventListener("paste", paste);
    return () => window.removeEventListener("paste", paste);
  }, []);

  // Pick up changes made on another tool when this page is shown again
  useEffect(() => setEntries(kept), []);

  // Only the selected image is processed for the preview
  useEffect(() => {
    if (!active) return;
    let stale = false;
    const timer = setTimeout(() => {
      render(active.file, s, slug).then(
        (result) => { if (!stale) setDone({ key, result, url: URL.createObjectURL(result.blob) }); },
        (e: Error) => { if (!stale) setDone({ key, error: e.message }); },
      );
    }, 300);
    return () => { stale = true; clearTimeout(timer); };
  }, [key]);

  useEffect(() => () => { if (done.url) URL.revokeObjectURL(done.url); }, [done.url]);

  async function downloadAll() {
    const used = new Set<string>();
    const failed: string[] = [];
    for (const [i, e] of entries.entries()) {
      setProgress(`Processing ${i + 1} of ${entries.length}…`);
      try {
        const r = await render(e.file, s, slug);
        let name = r.name;
        for (let n = 2; used.has(name.toLowerCase()); n++) name = r.name.replace(/(\.[^.]+)?$/, `-${n}$1`);
        used.add(name.toLowerCase());
        save(r.blob, name);
        await new Promise((ok) => setTimeout(ok, 300));
      } catch (err) {
        failed.push(`${e.file.name}: ${(err as Error).message}`);
      }
    }
    setRejected(failed);
    setProgress("");
  }

  const slider = (label: string, k: "quality" | "scale" | "brightness" | "contrast" | "saturate" | "gray" | "sepia", min: number, max: number, off = "") => (
    <label key={k}>{label}: {off || `${s[k]}%`}
      <input type="range" min={min} max={max} value={s[k]} disabled={!!off} onChange={(e) => set({ [k]: Number(e.target.value) })} />
    </label>
  );
  const size = (label: string, k: "width" | "height") => (
    <label>{label}<input type="number" min="1" max={MAX} placeholder="Auto" value={s[k] || ""} onChange={(e) => set({ [k]: Math.min(MAX, Math.max(0, Math.floor(Number(e.target.value) || 0))) })} /></label>
  );
  const png = s.format === "image/png" || (!s.format && active?.file.type === "image/png");

  return (
    <section className="quick-tool">
      <div className="container">
        <h1>{info[slug][0]}</h1>
        <p>{info[slug][1]}</p>
        <label className="studio-drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); add(Array.from(e.dataTransfer.files)); }}>
          <strong>＋ Add images</strong>
          <span>JPG, PNG, WebP or still GIF. Tap, drag and drop, or paste.</span>
          <input type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => { add(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
        </label>
        {rejected.length > 0 && <div role="alert" className="studio-alert">{rejected.map((m) => <p key={m}>Skipped {m}</p>)}</div>}
        <div className="studio">
          <div className="studio-card">
            {active ? (
              <>
                <img className="studio-preview" src={!original && ready ? done.url : active.thumb} alt="Preview" />
                {done.key === key && done.error ? <p role="alert" className="studio-alert">{done.error}</p>
                  : ready ? <p>{done.result!.dims}, {kb(active.file.size)} → {kb(done.result!.blob.size)}<br />{done.result!.note}</p>
                  : <p role="status">Processing…</p>}
                <button className="chip" onClick={() => setOriginal(!original)}>{original ? "Show result" : "Show original"}</button>
                <div className="thumbs">
                  {entries.map((e) => (
                    <span key={e.id} className={e.id === active.id ? "thumb on" : "thumb"}>
                      <button onClick={() => setActiveId(e.id)} aria-label={e.file.name}><img src={e.thumb} alt="" /></button>
                      <button className="thumb-x" onClick={() => remove([e])} aria-label={`Remove ${e.file.name}`}>×</button>
                    </span>
                  ))}
                </div>
              </>
            ) : <div className="studio-empty">Your preview will appear here</div>}
          </div>
          <div className="studio-card studio-panel">
            <label>Format
              <select value={s.format} onChange={(e) => set({ format: e.target.value })}>
                <option value="">Same as original</option><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option>
              </select>
            </label>
            {slider("Quality", "quality", 10, 100, png ? "not used for PNG (choose WebP or JPG to compress)" : "")}
            {slider("Size", "scale", 10, 200, s.width || s.height ? "set by width/height" : "")}
            <div className="row">{size("Width", "width")}{size("Height", "height")}</div>
            <div className="row">
              {([["Post", 1080, 1080], ["Story", 1080, 1920], ["YouTube", 1280, 720], ["Full HD", 1920, 1080]] as const).map(([n, w, h]) => <button className="chip" key={n} onClick={() => set({ width: w, height: h, mode: "crop" })}>{n}</button>)}
            </div>
            <label>When both width and height are set
              <select value={s.mode} onChange={(e) => set({ mode: e.target.value })}>
                <option value="inside">Lock ratio (fit inside)</option><option value="crop">Crop to fill</option><option value="fit">Fit with background</option><option value="stretch">Stretch</option>
              </select>
            </label>
            <div className="row">
              <button className="chip" onClick={() => set({ angle: (s.angle + 90) % 360 })}>Rotate</button>
              <button className="chip" onClick={() => set({ flipX: !s.flipX })}>Flip ↔</button>
              <button className="chip" onClick={() => set({ flipY: !s.flipY })}>Flip ↕</button>
              <button className="chip" onClick={() => set({ width: 0, height: 0 })}>Clear size</button>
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
            <button className="main-btn" disabled={!ready || !!progress} onClick={() => save(done.result!.blob, done.result!.name)}>Download this image</button>
            {entries.length > 1 && <button className="main-btn" disabled={!!progress} onClick={downloadAll}>{progress || `Download all (${entries.length})`}</button>}
            <div className="row">
              <button className="chip" onClick={() => setS(start(slug))}>Reset settings</button>
              <button className="chip" onClick={() => remove(kept)}>Clear images</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
