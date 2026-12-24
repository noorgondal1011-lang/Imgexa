import type { Metadata } from "next";
import PageShell from "../../components/PageShell";

export const metadata: Metadata = { title: "Terms and Conditions | Imgexa", description: "Imgexa terms and conditions." };

export default function TermsPage() {
  return (
    <PageShell title="Terms and Conditions" intro="The rules for using Imgexa.">
      <section className="section">
        <div className="container page-text">
          <h2>Using Imgexa</h2>
          <p>The core tools are free to use with no signup and no watermark.</p>
          <h2>Your content</h2>
          <p>Your images remain yours. Only upload images you have the right to use, and nothing unlawful.</p>
          <h2>No guarantee</h2>
          <p>Tools are provided as they are. Keep a copy of your original files and check results before using them.</p>
          <h2>Changes</h2>
          <p>Features and these terms may be updated from time to time.</p>
          <h2>Contact</h2>
          <p>Questions about these terms: imgexa8@gmail.com.</p>
        </div>
      </section>
    </PageShell>
  );
}
