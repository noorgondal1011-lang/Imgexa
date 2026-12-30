import Link from "next/link";
import type { Metadata } from "next";
import PageShell from "../../components/PageShell";

export const metadata: Metadata = { title: "Image Tools | Imgexa", description: "All Imgexa image tools in one place." };

export default function ToolsPage() {
  return (
    <PageShell title="Image Tools" intro="Fast, free and private. Pick a tool and get results in seconds.">
      <section className="section">
        <div className="container">
          <div className="section-heading"><h2>Everything You Need to Edit Images Online</h2></div>
          <div className="page-cards">
            <article className="page-card">
              <h3>Convert PNG to JPG</h3>
              <p>Convert PNG to JPG online with adjustable quality. Perfect for smaller, faster pages.</p>
              <Link href="/tools/png-to-jpg">Try tool →</Link>
            </article>
            <article className="page-card">
              <h3>Image Compressor</h3>
              <p>Compress image without losing quality. Reduce JPG, PNG and WebP size instantly.</p>
              <Link href="/tools/image-compressor">Try tool →</Link>
            </article>
            <article className="page-card">
              <h3>Image Resizer</h3>
              <p>Change image dimensions online by pixels or percentage while keeping the ratio.</p>
              <Link href="/tools/image-resizer">Try tool →</Link>
            </article>
            <article className="page-card">
              <h3>Background Remover</h3>
              <p>Remove background from image online and download a transparent PNG.</p>
              <Link href="/tools/background-remover">Try tool →</Link>
            </article>
            <article className="page-card">
              <h3>JPG to PNG</h3>
              <p>Convert JPG to PNG online free and keep transparency ready for design work.</p>
              <Link href="/tools/jpg-to-png">Try tool →</Link>
            </article>
            <article className="page-card">
              <h3>Convert to WebP</h3>
              <p>Turn JPG or PNG images into smaller WebP files.</p>
              <Link href="/tools/webp-converter">Try tool →</Link>
            </article>
            <article className="page-card">
              <h3>Rotate and Flip</h3>
              <p>Rotate or mirror an image in a tap.</p>
              <Link href="/tools/rotate-flip">Try tool →</Link>
            </article>
            <article className="page-card">
              <h3>Black and White</h3>
              <p>Turn colour photos into black and white.</p>
              <Link href="/tools/black-and-white">Try tool →</Link>
            </article>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
