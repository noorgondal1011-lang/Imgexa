import Link from "next/link";
import { toolRoutes } from "./toolRoutes";

export default function SiteFooter() {
  return (
    <>
      <footer className="site-footer" id="contact">
        <div className="container footer-grid">
          <div className="footer-about">
            <Link href="/" className="brand footer-brand">
              <span className="brand-mark">
                <span className="brand-pill" />
                <i className="dot dot-one" />
                <i className="dot dot-two" />
                <i className="dot dot-three" />
                <i className="dot dot-four" />
              </span>
              <span className="brand-name">img<em>exa</em></span>
            </Link>
            <p>Free online image tools to compress, resize, convert and edit images in seconds. Built for creators, businesses and everyone who works with images.</p>
            <div className="social-links">
              <a href="https://www.facebook.com/" aria-label="Facebook">f</a>
              <a href="https://www.instagram.com/imgexa_offical" aria-label="Instagram">◎</a>
              <a href="https://www.linkedin.com/" aria-label="LinkedIn">in</a>
            </div>
          </div>

          <div>
            <h3>Company</h3>
            <Link href="/about">About Us</Link>
            <Link href="/contact">Contact Us</Link>
            <Link href="/">Home</Link>
            <Link href="/privacy-policy">Privacy Policy</Link>
            <Link href="/terms">Terms Conditions</Link>
          </div>

          <div>
            <h3>Tools</h3>
            <Link href={toolRoutes["Convert PNG to JPG"]}>Convert PNG to JPG</Link>
            <Link href={toolRoutes["Image Compressor"]}>Image Compressor</Link>
            <Link href={toolRoutes["Image Resizer"]}>Image Resizer</Link>
            <Link href={toolRoutes["Background Remover"]}>Background Remover</Link>
            <Link href={toolRoutes["JPG to PNG"]}>JPG to PNG</Link>
            <Link href={toolRoutes["Convert to WebP"]}>Convert to WebP</Link>
            <Link href={toolRoutes["Rotate and Flip"]}>Rotate and Flip</Link>
            <Link href={toolRoutes["Black and White"]}>Black and White</Link>
          </div>

          <div>
            <h3>Contact Info</h3>
            <p className="contact-line">✉　imgexa8@gmail.com</p>
            <p className="contact-line">◎　Instagram: imgexa_offical</p>
            <p className="contact-line">f　 Facebook: Imgexa Offical</p>
            <p className="contact-line">in　 LinkedIn: Imgexa_offical</p>
            <form className="subscribe-form" action="mailto:imgexa8@gmail.com" method="post" encType="text/plain">
              <input type="email" name="Subscribe" placeholder="Enter your email" aria-label="Your email" />
              <button type="submit" aria-label="Subscribe">→</button>
            </form>
          </div>
        </div>
        <div className="container footer-bottom">© 2026 Imgexa. All rights reserved.</div>
      </footer>
      <a href="#" className="back-to-top" aria-label="Back to top">↑</a>
    </>
  );
}
