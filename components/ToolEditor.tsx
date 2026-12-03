"use client";

import Link from "next/link";
import {
    useEffect,
    useMemo,
    useRef,
    useState,
    type ChangeEvent,
    type DragEvent,
} from "react";
import styles from "./ToolEditor.module.css";

type ToolEditorProps = {
    slug: string;
};

type ToolInfo = {
    title: string;
    description: string;
    icon: string;
    features: string[];
    tip: string;
};

const toolSettings: Record<string, ToolInfo> = {
    "png-to-jpg": {
        title: "PNG to JPG Converter",
        description: "Convert PNG images into JPG format online.",
        icon: "🔄",
        features: [
            "Adjustable JPG quality",
            "Transparent areas become clean white",
            "Smaller files for sharing and uploads",
        ],
        tip: "Use 80–90% quality for the best balance between size and sharpness.",
    },
    "jpg-to-png": {
        title: "JPG to PNG Converter",
        description: "Convert JPG images into PNG format.",
        icon: "🖼️",
        features: [
            "Lossless PNG output",
            "Keeps the original resolution",
            "Ready for editing and design tools",
        ],
        tip: "PNG files are usually larger than JPG because they are lossless.",
    },
    "image-compressor": {
        title: "Image Compressor",
        description: "Reduce image file size with adjustable quality.",
        icon: "🗜️",
        features: [
            "WebP or JPG output",
            "Live before / after size comparison",
            "Quality presets for one-click compression",
        ],
        tip: "WebP gives the smallest files. Choose JPG if you need maximum compatibility.",
    },
    "image-resizer": {
        title: "Image Resizer",
        description: "Resize images using custom width and height.",
        icon: "📐",
        features: [
            "Lock aspect ratio to avoid stretching",
            "Social media and screen size presets",
            "Quick scale buttons (25%, 50%, 75%)",
        ],
        tip: "Keep the aspect ratio locked so your image never looks stretched.",
    },
    "background-remover": {
        title: "Background Remover",
        description: "Remove image backgrounds and download transparent PNGs.",
        icon: "✨",
        features: [
            "AI-powered cut-out",
            "Transparent PNG download",
            "Preview on light, dark or colored backgrounds",
        ],
        tip: "Photos with a clear subject and good lighting give the cleanest results.",
    },
};

const toolOrder = [
    "image-compressor",
    "image-resizer",
    "background-remover",
    "png-to-jpg",
    "jpg-to-png",
];

const resizePresets = [
    { label: "HD · 1280×720", w: 1280, h: 720 },
    { label: "Full HD · 1920×1080", w: 1920, h: 1080 },
    { label: "Instagram · 1080×1080", w: 1080, h: 1080 },
    { label: "Story · 1080×1920", w: 1080, h: 1920 },
    { label: "Facebook Cover · 820×312", w: 820, h: 312 },
    { label: "Thumbnail · 300×300", w: 300, h: 300 },
];

const previewBackgrounds = [
    { id: "checker", label: "Transparent" },
    { id: "white", label: "White" },
    { id: "dark", label: "Dark" },
    { id: "brand", label: "Indigo" },
];

function formatSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function readDimensions(file: File): Promise<{ w: number; h: number }> {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();

        img.onload = () => {
            resolve({ w: img.naturalWidth, h: img.naturalHeight });
            URL.revokeObjectURL(url);
        };
        img.onerror = () => {
            reject(new Error("Could not read this image."));
            URL.revokeObjectURL(url);
        };
        img.src = url;
    });
}

export default function ToolEditor({ slug }: ToolEditorProps) {
    const tool = toolSettings[slug];

    const inputRef = useRef<HTMLInputElement>(null);

    const [file, setFile] = useState<File | null>(null);
    const [dimensions, setDimensions] = useState<{ w: number; h: number } | null>(null);
    const [result, setResult] = useState<Blob | null>(null);
    const [resultDimensions, setResultDimensions] = useState<{ w: number; h: number } | null>(null);
    const [quality, setQuality] = useState(80);
    const [compressFormat, setCompressFormat] = useState<"webp" | "jpeg">("webp");
    const [width, setWidth] = useState(800);
    const [height, setHeight] = useState(600);
    const [lockRatio, setLockRatio] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [dragging, setDragging] = useState(false);
    const [previewBg, setPreviewBg] = useState("checker");

    const preview = useMemo(
        () => (file ? URL.createObjectURL(file) : ""),
        [file]
    );
    const resultUrl = useMemo(
        () => (result ? URL.createObjectURL(result) : ""),
        [result]
    );

    useEffect(() => {
        return () => {
            if (preview) URL.revokeObjectURL(preview);
        };
    }, [preview]);

    useEffect(() => {
        return () => {
            if (resultUrl) URL.revokeObjectURL(resultUrl);
        };
    }, [resultUrl]);

    if (!tool) {
        return (
            <main className={styles.workspace}>
                <div className={styles.notFound}>
                    <h1>Tool not found</h1>
                    <p>This tool does not exist. Please pick one from our tools list.</p>
                    <Link href="/" className={styles.backLink}>
                        ← Back to Imgexa
                    </Link>
                </div>
            </main>
        );
    }

    async function acceptFile(selected: File | null | undefined) {
        setResult(null);
        setResultDimensions(null);
        setError("");
        setMessage("");

        if (!selected) return;

        if (!selected.type.startsWith("image/")) {
            setError("Please select a valid image (JPG, PNG or WebP).");
            setFile(null);
            setDimensions(null);
            return;
        }

        if (selected.size > 10 * 1024 * 1024) {
            setError("Maximum image size is 10 MB.");
            setFile(null);
            setDimensions(null);
            return;
        }

        try {
            const dims = await readDimensions(selected);
            setFile(selected);
            setDimensions(dims);
            setWidth(dims.w);
            setHeight(dims.h);
        } catch (err) {
            setFile(null);
            setDimensions(null);
            setError(err instanceof Error ? err.message : "Could not read this image.");
        }
    }

    function handleFile(event: ChangeEvent<HTMLInputElement>) {
        const selected = event.target.files?.[0];
        void acceptFile(selected);
        event.target.value = "";
    }

    function handleDrop(event: DragEvent<HTMLElement>) {
        event.preventDefault();
        setDragging(false);
        void acceptFile(event.dataTransfer.files?.[0]);
    }

    function handleDragOver(event: DragEvent<HTMLElement>) {
        event.preventDefault();
        setDragging(true);
    }

    function resetTool() {
        setFile(null);
        setDimensions(null);
        setResult(null);
        setResultDimensions(null);
        setError("");
        setMessage("");
    }

    function changeWidth(value: number) {
        setWidth(value);
        if (lockRatio && dimensions && value > 0) {
            setHeight(Math.max(1, Math.round((value * dimensions.h) / dimensions.w)));
        }
    }

    function changeHeight(value: number) {
        setHeight(value);
        if (lockRatio && dimensions && value > 0) {
            setWidth(Math.max(1, Math.round((value * dimensions.w) / dimensions.h)));
        }
    }

    function applyScale(percent: number) {
        if (!dimensions) return;
        setWidth(Math.max(1, Math.round((dimensions.w * percent) / 100)));
        setHeight(Math.max(1, Math.round((dimensions.h * percent) / 100)));
    }

    function canvasBlob(
        canvas: HTMLCanvasElement,
        type: string,
        imageQuality?: number
    ): Promise<Blob> {
        return new Promise((resolve, reject) => {
            canvas.toBlob(
                (blob) => {
                    if (blob) resolve(blob);
                    else reject(new Error("Image processing failed."));
                },
                type,
                imageQuality
            );
        });
    }

    async function processImage() {
        if (!file) {
            setError("Please select an image first.");
            return;
        }

        setLoading(true);
        setError("");
        setMessage("");
        setResult(null);
        setResultDimensions(null);

        try {
            if (slug === "background-remover") {
                const formData = new FormData();
                formData.append("image", file);

                const response = await fetch("/api/remove-background", {
                    method: "POST",
                    body: formData,
                });

                if (!response.ok) {
                    const data = await response.json();
                    throw new Error(data.error || "Background removal failed.");
                }

                setResult(await response.blob());
                setResultDimensions(dimensions);
                setMessage("Background removed successfully!");
                return;
            }

            const image = new Image();
            const imageUrl = URL.createObjectURL(file);

            try {
                image.src = imageUrl;
                await image.decode();

                const canvas = document.createElement("canvas");
                const context = canvas.getContext("2d");

                if (!context) throw new Error("Canvas is not supported.");

                const outputWidth =
                    slug === "image-resizer" ? width : image.naturalWidth;

                const outputHeight =
                    slug === "image-resizer" ? height : image.naturalHeight;

                if (outputWidth < 1 || outputHeight < 1) {
                    throw new Error("Width and height must be greater than zero.");
                }

                canvas.width = outputWidth;
                canvas.height = outputHeight;

                const needsWhiteBackground =
                    slug === "png-to-jpg" ||
                    (slug === "image-compressor" && compressFormat === "jpeg");

                if (needsWhiteBackground) {
                    context.fillStyle = "#ffffff";
                    context.fillRect(0, 0, outputWidth, outputHeight);
                }

                context.drawImage(image, 0, 0, outputWidth, outputHeight);

                let outputType = file.type;
                let outputQuality: number | undefined;

                if (slug === "png-to-jpg") {
                    outputType = "image/jpeg";
                    outputQuality = quality / 100;
                } else if (slug === "jpg-to-png") {
                    outputType = "image/png";
                } else if (slug === "image-compressor") {
                    outputType = compressFormat === "webp" ? "image/webp" : "image/jpeg";
                    outputQuality = quality / 100;
                } else if (slug === "image-resizer") {
                    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
                        outputType = "image/png";
                    }
                }

                const blob = await canvasBlob(canvas, outputType, outputQuality);

                setResult(blob);
                setResultDimensions({ w: outputWidth, h: outputHeight });
                setMessage("Your image is ready to download!");
            } finally {
                URL.revokeObjectURL(imageUrl);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }

    function downloadImage() {
        if (!result || !file) return;

        const extension =
            result.type === "image/jpeg"
                ? "jpg"
                : result.type.split("/")[1] || "png";

        const baseName = file.name.replace(/\.[^/.]+$/, "") || "image";
        const url = URL.createObjectURL(result);
        const link = document.createElement("a");

        link.href = url;
        link.download = `${baseName}-imgexa.${extension}`;
        link.click();

        URL.revokeObjectURL(url);
    }

    const currentStep = result ? 3 : file ? 2 : 1;

    const savedPercent =
        file && result
            ? Math.round(((file.size - result.size) / file.size) * 100)
            : 0;

    const resultIsTransparent =
        slug === "background-remover" ||
        (result?.type === "image/png" && slug !== "png-to-jpg");

    const processLabel =
        slug === "background-remover"
            ? "Remove Background"
            : slug === "image-compressor"
                ? "Compress Image"
                : slug === "image-resizer"
                    ? "Resize Image"
                    : "Convert Image";

    return (
        <main className={styles.workspace}>
            <div className={styles.container}>
                <Link href="/" className={styles.backLink}>
                    ← All tools
                </Link>

                <header className={styles.heading}>
                    <span className={styles.tag}>
                        <span className={styles.tagIcon}>{tool.icon}</span>
                        FREE ONLINE IMAGE TOOL
                    </span>
                    <h1>{tool.title}</h1>
                    <p>{tool.description}</p>

                    <ul className={styles.badges}>
                        <li>✓ 100% Free</li>
                        <li>✓ No signup</li>
                        <li>✓ Secure &amp; private</li>
                    </ul>
                </header>

                <ol className={styles.steps}>
                    {["Upload", "Customize", "Download"].map((label, index) => {
                        const step = index + 1;
                        const state =
                            step < currentStep
                                ? styles.stepDone
                                : step === currentStep
                                    ? styles.stepActive
                                    : "";

                        return (
                            <li key={label} className={`${styles.step} ${state}`}>
                                <span className={styles.stepNumber}>
                                    {step < currentStep ? "✓" : step}
                                </span>
                                <span className={styles.stepLabel}>{label}</span>
                            </li>
                        );
                    })}
                </ol>

                <section className={styles.editor}>
                    <input
                        ref={inputRef}
                        className={styles.hiddenInput}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFile}
                    />

                    {!file && (
                        <div
                            className={`${styles.dropzone} ${dragging ? styles.dropzoneActive : ""}`}
                            onDragOver={handleDragOver}
                            onDragLeave={() => setDragging(false)}
                            onDrop={handleDrop}
                            onClick={() => inputRef.current?.click()}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(event) => {
                                if (event.key === "Enter" || event.key === " ") {
                                    event.preventDefault();
                                    inputRef.current?.click();
                                }
                            }}
                        >
                            <span className={styles.dropIcon}>⬆</span>
                            <strong>Drag &amp; drop your image here</strong>
                            <span className={styles.dropHint}>or click to browse from your device</span>
                            <span className={styles.dropButton}>Choose Image</span>
                            <span className={styles.dropFormats}>
                                JPG, PNG or WebP · Max 10 MB
                            </span>
                        </div>
                    )}

                    {file && (
                        <div className={styles.fileBar}>
                            <img src={preview} alt="" className={styles.fileThumb} />
                            <div className={styles.fileMeta}>
                                <strong title={file.name}>{file.name}</strong>
                                <span>
                                    {formatSize(file.size)}
                                    {dimensions && ` · ${dimensions.w} × ${dimensions.h} px`}
                                </span>
                            </div>
                            <div className={styles.fileActions}>
                                <button
                                    type="button"
                                    className={styles.linkButton}
                                    onClick={() => inputRef.current?.click()}
                                >
                                    Change
                                </button>
                                <button
                                    type="button"
                                    className={styles.linkButtonDanger}
                                    onClick={resetTool}
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                    )}

                    {error && (
                        <p className={styles.error} role="alert">
                            ⚠ {error}
                        </p>
                    )}

                    {file && !result && (
                        <>
                            {(slug === "png-to-jpg" || slug === "image-compressor") && (
                                <div className={styles.panel}>
                                    <h2 className={styles.panelTitle}>Settings</h2>

                                    {slug === "image-compressor" && (
                                        <div className={styles.field}>
                                            <span className={styles.fieldLabel}>Output format</span>
                                            <div className={styles.segmented}>
                                                <button
                                                    type="button"
                                                    className={compressFormat === "webp" ? styles.segActive : ""}
                                                    onClick={() => setCompressFormat("webp")}
                                                >
                                                    WebP <small>smallest</small>
                                                </button>
                                                <button
                                                    type="button"
                                                    className={compressFormat === "jpeg" ? styles.segActive : ""}
                                                    onClick={() => setCompressFormat("jpeg")}
                                                >
                                                    JPG <small>compatible</small>
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    <div className={styles.field}>
                                        <label className={styles.rangeLabel} htmlFor="quality">
                                            <span className={styles.fieldLabel}>Image quality</span>
                                            <strong className={styles.rangeValue}>{quality}%</strong>
                                        </label>
                                        <input
                                            id="quality"
                                            className={styles.range}
                                            type="range"
                                            min="10"
                                            max="100"
                                            value={quality}
                                            onChange={(event) => setQuality(Number(event.target.value))}
                                        />
                                        <div className={styles.chips}>
                                            {[
                                                { label: "Smallest file", value: 40 },
                                                { label: "Balanced", value: 70 },
                                                { label: "High quality", value: 90 },
                                            ].map((preset) => (
                                                <button
                                                    key={preset.label}
                                                    type="button"
                                                    className={`${styles.chip} ${quality === preset.value ? styles.chipActive : ""}`}
                                                    onClick={() => setQuality(preset.value)}
                                                >
                                                    {preset.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {slug === "image-resizer" && (
                                <div className={styles.panel}>
                                    <h2 className={styles.panelTitle}>Dimensions</h2>

                                    <div className={styles.field}>
                                        <span className={styles.fieldLabel}>Quick scale</span>
                                        <div className={styles.chips}>
                                            {[25, 50, 75, 100].map((percent) => (
                                                <button
                                                    key={percent}
                                                    type="button"
                                                    className={styles.chip}
                                                    onClick={() => applyScale(percent)}
                                                >
                                                    {percent}%
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className={styles.dimensions}>
                                        <label>
                                            Width (px)
                                            <input
                                                type="number"
                                                min="1"
                                                value={width}
                                                onChange={(event) => changeWidth(Number(event.target.value))}
                                            />
                                        </label>
                                        <span className={styles.dimX}>×</span>
                                        <label>
                                            Height (px)
                                            <input
                                                type="number"
                                                min="1"
                                                value={height}
                                                onChange={(event) => changeHeight(Number(event.target.value))}
                                            />
                                        </label>
                                    </div>

                                    <label className={styles.checkRow}>
                                        <input
                                            type="checkbox"
                                            checked={lockRatio}
                                            onChange={(event) => setLockRatio(event.target.checked)}
                                        />
                                        Lock aspect ratio
                                    </label>

                                    <div className={styles.field}>
                                        <span className={styles.fieldLabel}>Popular sizes</span>
                                        <div className={styles.chips}>
                                            {resizePresets.map((preset) => (
                                                <button
                                                    key={preset.label}
                                                    type="button"
                                                    className={styles.chip}
                                                    onClick={() => {
                                                        setLockRatio(false);
                                                        setWidth(preset.w);
                                                        setHeight(preset.h);
                                                    }}
                                                >
                                                    {preset.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {slug === "jpg-to-png" && (
                                <p className={styles.note}>
                                    ℹ Your image will be converted to lossless PNG at its original resolution.
                                </p>
                            )}

                            {slug === "background-remover" && (
                                <p className={styles.note}>
                                    ℹ Our AI detects the subject and removes the background automatically.
                                </p>
                            )}

                            <div className={styles.actions}>
                                <button
                                    type="button"
                                    className={styles.process}
                                    onClick={processImage}
                                    disabled={!file || loading}
                                >
                                    {loading && <span className={styles.spinner} />}
                                    {loading ? "Processing..." : processLabel}
                                </button>

                                <button
                                    type="button"
                                    className={styles.reset}
                                    onClick={resetTool}
                                    disabled={loading}
                                >
                                    Reset
                                </button>
                            </div>
                        </>
                    )}

                    {file && result && (
                        <div className={styles.resultArea}>
                            {message && (
                                <p className={styles.success} role="status">
                                    ✓ {message}
                                </p>
                            )}

                            {slug === "background-remover" && (
                                <div className={styles.bgPicker}>
                                    <span className={styles.fieldLabel}>Preview background</span>
                                    <div className={styles.chips}>
                                        {previewBackgrounds.map((bg) => (
                                            <button
                                                key={bg.id}
                                                type="button"
                                                className={`${styles.chip} ${previewBg === bg.id ? styles.chipActive : ""}`}
                                                onClick={() => setPreviewBg(bg.id)}
                                            >
                                                {bg.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className={styles.compare}>
                                <figure className={styles.compareCard}>
                                    <figcaption>
                                        <span className={styles.compareBadge}>Before</span>
                                        <span className={styles.compareInfo}>
                                            {formatSize(file.size)}
                                            {dimensions && ` · ${dimensions.w}×${dimensions.h}`}
                                        </span>
                                    </figcaption>
                                    <div className={styles.compareImage}>
                                        <img src={preview} alt="Original" />
                                    </div>
                                </figure>

                                <figure className={styles.compareCard}>
                                    <figcaption>
                                        <span className={`${styles.compareBadge} ${styles.compareBadgeNew}`}>
                                            After
                                        </span>
                                        <span className={styles.compareInfo}>
                                            {formatSize(result.size)}
                                            {resultDimensions && ` · ${resultDimensions.w}×${resultDimensions.h}`}
                                        </span>
                                    </figcaption>
                                    <div
                                        className={`${styles.compareImage} ${resultIsTransparent
                                            ? styles[`bg_${previewBg}`] || styles.bg_checker
                                            : ""
                                            }`}
                                    >
                                        <img src={resultUrl} alt="Processed" />
                                    </div>
                                </figure>
                            </div>

                            <div className={styles.stats}>
                                <div className={styles.stat}>
                                    <span>Original</span>
                                    <strong>{formatSize(file.size)}</strong>
                                </div>
                                <div className={styles.stat}>
                                    <span>New size</span>
                                    <strong>{formatSize(result.size)}</strong>
                                </div>
                                <div
                                    className={`${styles.stat} ${savedPercent > 0 ? styles.statGood : styles.statNeutral}`}
                                >
                                    <span>{savedPercent >= 0 ? "Saved" : "Increased"}</span>
                                    <strong>{Math.abs(savedPercent)}%</strong>
                                </div>
                            </div>

                            <div className={styles.actions}>
                                <button
                                    type="button"
                                    onClick={downloadImage}
                                    className={styles.download}
                                >
                                    ⬇ Download Image
                                </button>
                                <button
                                    type="button"
                                    className={styles.reset}
                                    onClick={() => setResult(null)}
                                >
                                    Edit settings
                                </button>
                                <button
                                    type="button"
                                    className={styles.reset}
                                    onClick={resetTool}
                                >
                                    New image
                                </button>
                            </div>
                        </div>
                    )}
                </section>

                <section className={styles.infoGrid}>
                    <div className={styles.infoCard}>
                        <h2>Why use this tool?</h2>
                        <ul>
                            {tool.features.map((feature) => (
                                <li key={feature}>{feature}</li>
                            ))}
                        </ul>
                        <p className={styles.tip}>💡 {tool.tip}</p>
                    </div>

                    <div className={styles.infoCard}>
                        <h2>How it works</h2>
                        <ol className={styles.howList}>
                            <li>
                                <strong>Upload</strong> your image by dragging it in or browsing.
                            </li>
                            <li>
                                <strong>Customize</strong> the options for your needs.
                            </li>
                            <li>
                                <strong>Download</strong> the finished image instantly.
                            </li>
                        </ol>
                    </div>
                </section>

                <section className={styles.moreTools}>
                    <h2>More free tools</h2>
                    <div className={styles.toolGrid}>
                        {toolOrder
                            .filter((key) => key !== slug)
                            .map((key) => (
                                <Link
                                    key={key}
                                    href={`/tools/${key}`}
                                    className={styles.toolLink}
                                >
                                    <span className={styles.toolLinkIcon}>
                                        {toolSettings[key].icon}
                                    </span>
                                    <span>
                                        <strong>{toolSettings[key].title}</strong>
                                        <small>{toolSettings[key].description}</small>
                                    </span>
                                </Link>
                            ))}
                    </div>
                </section>

                <p className={styles.privacy}>
                    Your image is processed in your browser for these four tools.
                    Background removal uses a connected AI service.
                </p>
            </div>
        </main>
    );
}
