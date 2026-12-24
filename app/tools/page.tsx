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
              <a href="/tools/png-to-jpg">Try tool →</a>
            </article>
            <article className="page-card">
              <h3>Image Compressor</h3>
              <p>Compress image without losing quality. Reduce JPG, PNG and WebP size instantly.</p>
              <a href="/tools/image-compressor">Try tool →</a>
            </article>
            <article className="page-card">
              <h3>Image Resizer</h3>
              <p>Change image dimensions online by pixels or percentage while keeping the ratio.</p>
              <a href="/tools/image-resizer">Try tool →</a>
            </article>
            <article className="page-card">
              <h3>Background Remover</h3>
              <p>Remove background from image online and download a transparent PNG.</p>
              <a href="/tools/background-remover">Try tool →</a>
            </article>
            <article className="page-card">
              <h3>JPG to PNG</h3>
              <p>Convert JPG to PNG online free and keep transparency ready for design work.</p>
              <a href="/tools/jpg-to-png">Try tool →</a>
            </article>
            <article className="page-card">
              <h3>Convert to WebP</h3>
              <p>Turn JPG or PNG images into smaller WebP files.</p>
              <a href="/tools/webp-converter">Try tool →</a>
            </article>
            <article className="page-card">
              <h3>Rotate and Flip</h3>
              <p>Rotate or mirror an image in a tap.</p>
              <a href="/tools/rotate-flip">Try tool →</a>
            </article>
            <article className="page-card">
              <h3>Black and White</h3>
              <p>Turn colour photos into black and white.</p>
              <a href="/tools/black-and-white">Try tool →</a>
            </article>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
