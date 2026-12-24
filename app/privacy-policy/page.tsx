import type { Metadata } from "next";
import PageShell from "../../components/PageShell";

export const metadata: Metadata = { title: "Privacy Policy | Imgexa", description: "Imgexa privacy policy." };

export default function PrivacyPage() {
  return (
    <PageShell title="Privacy Policy" intro="How Imgexa handles your images and information.">
      <section className="section">
        <div className="container page-text">
          <h2>Your images</h2>
          <p>Compression, resizing and format conversion happen in your browser. The Background Remover sends your image through our server to the remove.bg service to create the cut-out.</p>
          <h2>Accounts</h2>
          <p>You do not need to sign up to use Imgexa.</p>
          <h2>When you contact us</h2>
          <p>If you email us, we receive your email address and message and use them to reply.</p>
          <h2>Questions</h2>
          <p>Write to us at imgexa8@gmail.com.</p>
        </div>
      </section>
    </PageShell>
  );
}
