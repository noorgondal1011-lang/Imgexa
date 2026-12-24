import type { Metadata } from "next";
import PageShell from "../../components/PageShell";

export const metadata: Metadata = { title: "About Imgexa | Imgexa", description: "About Imgexa free online image tools." };

export default function AboutPage() {
  return (
    <PageShell title="About Imgexa" intro="Free online image tools to compress, resize, convert and edit images in seconds.">
      <section className="section">
        <div className="container page-text">
          <h2>One Place for Your Everyday Image Editing Needs</h2>
          <p>Imgexa brings essential image editing tools together in one simple platform. Compress, resize, convert and prepare your images for websites, social media, online stores and creative projects.</p>
          <p>Built for creators, businesses and everyone who works with images.</p>
        </div>
      </section>
      <section className="section section-light">
        <div className="container">
          <div className="section-heading"><h2>Why Use Imgexa</h2></div>
          <div className="page-cards">
            <article className="page-card">
              <h3>Before and After</h3>
              <p>Compare quality side by side before you download.</p>
            </article>
            <article className="page-card">
              <h3>Lightning Fast</h3>
              <p>Optimised processing gives results in just seconds.</p>
            </article>
            <article className="page-card">
              <h3>Private and Free</h3>
              <p>No signup, no watermark. Your files stay safe.</p>
            </article>
          </div>
        </div>
      </section>
      <section className="container cta-section">
        <h2>Ready to Edit Your Images?</h2>
        <p>Pick a tool and get results in seconds.</p>
        <a href="/tools" className="hero-button">Explore Image Tools</a>
      </section>
    </PageShell>
  );
}
