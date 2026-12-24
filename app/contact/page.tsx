import type { Metadata } from "next";
import PageShell from "../../components/PageShell";

export const metadata: Metadata = { title: "Contact Us | Imgexa", description: "Contact Imgexa by email or social media." };

export default function ContactPage() {
  return (
    <PageShell title="Contact Us" intro="Have a question or feedback about Imgexa? Get in touch with us.">
      <section className="section">
        <div className="container contact-grid">
          <div className="page-card">
            <h2>Contact Info</h2>
            <p>Email: <a href="mailto:imgexa8@gmail.com">imgexa8@gmail.com</a></p>
            <p>Instagram: <a href="https://www.instagram.com/imgexa_offical">imgexa_offical</a></p>
            <p>Facebook: Imgexa Offical</p>
            <p>LinkedIn: Imgexa_offical</p>
          </div>
          <form className="page-card contact-form" action="mailto:imgexa8@gmail.com" method="post" encType="text/plain">
            <h2>Send a Message</h2>
            <label>Name<input name="Name" required /></label>
            <label>Email<input name="Email" type="email" required /></label>
            <label>Message<textarea name="Message" rows={5} required /></label>
            <button type="submit">Open in Email App</button>
          </form>
        </div>
      </section>
      <section className="section section-light faq-section">
        <div className="container">
          <div className="section-heading"><h2>Frequently Asked Questions</h2></div>
          <div className="faq-list">
            <details><summary>How do I convert PNG to JPG online?</summary><p>Upload your PNG file, choose JPG as the output, set the quality and click convert. Your JPG is ready to download in seconds.</p></details>
            <details><summary>Is Imgexa really free?</summary><p>Yes. All core tools are free to use with no signup and no watermark.</p></details>
            <details><summary>Will compression reduce my image quality?</summary><p>Our smart compression keeps visible quality almost identical while reducing file size heavily. Use the before and after preview to check.</p></details>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
