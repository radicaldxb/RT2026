"use client";

import Link from "next/link";
import LegalPageLayout from "@/components/LegalPageLayout";

export default function Privacy() {
  return (
    <LegalPageLayout
      eyebrow="Legal"
      title="Privacy Policy"
      date="Last updated: 9 December 2026"
    >
      <p>
        Radical Thinking (&quot;we&quot;, &quot;us&quot;) is an AI advisory based in Dubai. This policy explains what we collect when you visit radical-thinking.net or talk to our assistant, why we collect it, who helps us process it, and what you can ask us to do with it.
      </p>

      <h2>When you chat with our assistant</h2>
      <p>
        The chat at <Link href="/chat">/chat</Link> is run by an AI model. We store the conversation so the assistant can follow the thread and so we can follow up if you ask us to. This includes:
      </p>
      <ul>
        <li>the messages you type and the assistant&apos;s replies;</li>
        <li>details you choose to share, such as your name, email address, company, website and location;</li>
        <li>your approximate country (from your IP address, used to apply the right privacy rules), the type of device (mobile, tablet or desktop), the page you started on, and the website that referred you (the site name only, not the full address).</li>
      </ul>
      <p>
        If you share your email and confirm the summary at the end of a conversation, we send that summary to our team so we can get back to you. If you are in the European Economic Area, the United Kingdom or Switzerland, we only do this after you explicitly agree in the chat. Every follow-up email includes an unsubscribe link, and unsubscribing stops all further contact.
      </p>
      <p>
        Please do not share sensitive information (such as health, financial account or identity numbers) in the chat.
      </p>

      <h2>When you browse the website</h2>
      <p>
        We count visits and chat steps (for example &quot;opened the chat&quot; or &quot;sent a first message&quot;) as anonymous daily totals. These counters contain no names, emails or IP addresses. Your browser keeps a small record of how your visit started (referring site and landing page) for the length of your visit, so it can be attached to a conversation if you start one.
      </p>
      <p>
        We use Google Tag Manager to load Google Analytics, which helps us understand overall website traffic. Google may set cookies and process your IP address for this.
      </p>
      <p>
        We also use Microsoft Clarity to see how visitors use our pages, through heatmaps and anonymised session recordings (mouse movement, clicks and scrolling). Clarity does not record what you type into forms, and the chat conversation is hidden from recordings. Microsoft may set cookies for this. You can block or delete cookies in your browser settings.
      </p>
      <p>
        To protect the chat from automated abuse, we temporarily use your IP address to limit how many messages and conversations can be started. We may also use Cloudflare Turnstile, which checks that a real person is using the chat.
      </p>

      <h2>Cookies and local storage</h2>
      <ul>
        <li><strong>Chat verification cookie</strong>: a signed cookie that confirms your chat session passed the bot check. It expires after 30 minutes of inactivity.</li>
        <li><strong>Chat history in your browser</strong>: your recent messages are kept in your browser&apos;s local storage so the chat survives a page refresh. The Clear button removes them.</li>
        <li><strong>Analytics cookies</strong>: set by Google Analytics and Microsoft Clarity, as described above.</li>
      </ul>

      <h2>Who processes your data</h2>
      <p>We use trusted service providers to run the website and the assistant:</p>
      <ul>
        <li><strong>Anthropic</strong>: generates the assistant&apos;s replies from your messages.</li>
        <li><strong>Supabase</strong>: stores chat conversations.</li>
        <li><strong>Upstash</strong>: stores anonymous counters and short-lived rate-limit records.</li>
        <li><strong>n8n</strong>: sends conversation summaries and follow-up emails to our team.</li>
        <li><strong>Netlify</strong>: hosts the website.</li>
        <li><strong>Google</strong>: website analytics.</li>
        <li><strong>Microsoft</strong>: heatmaps and session recordings (Clarity).</li>
        <li><strong>Cloudflare</strong>: bot protection for the chat, when enabled.</li>
      </ul>
      <p>
        These providers may process data outside your country. They only use it to provide their service to us. We do not sell your personal information.
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep chat conversations for as long as they are useful for following up with you, or until you ask us to delete them. Anonymous daily counters are kept for about 13 months. Rate-limit records expire within a day.
      </p>

      <h2>Your rights</h2>
      <p>
        You can ask us to show you, correct or delete the information we hold about you, or to stop contacting you. Depending on where you live, you may also have the right to object to or restrict how we use your data, and to complain to your local data protection authority. Ask in{" "}
        <Link href="/chat?ref=privacy&source=privacy">the chat</Link> (choose &ldquo;Get in touch&rdquo;) or message us on{" "}
        <a href="https://www.linkedin.com/company/radicalthinking" target="_blank" rel="noopener noreferrer">LinkedIn</a>, and we will respond within 30 days.
      </p>

      <h2>Security</h2>
      <p>
        We use industry-standard measures to protect your information, including encrypted connections and access controls. No method of transmission or storage is completely secure, so we cannot guarantee absolute security.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        We may update this policy as our website and services change. The date at the top shows when it was last updated.
      </p>

      <h2>Contact us</h2>
      <p>
        Questions about this policy or your data:{" "}
        <Link href="/chat?ref=privacy&source=privacy">ask in the chat</Link> or message us on{" "}
        <a href="https://www.linkedin.com/company/radicalthinking" target="_blank" rel="noopener noreferrer">LinkedIn</a>.
      </p>
    </LegalPageLayout>
  );
}
