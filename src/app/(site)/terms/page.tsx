import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Prose } from "@/app-ext/site/blocks";
import { contact } from "@/app-ext/site/config";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "The rules for using AllYourEventPhotos as a host or a guest.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  const reach = contact();
  return (
    <>
      <PageHero eyebrow="Legal" title="Terms of use" lead="Last updated 28 December 2026. By using AllYourEventPhotos you agree to these terms." />
      <Prose>
        <h2>The service</h2>
        <p>
          AllYourEventPhotos lets hosts upload event photos and share them privately with guests, who can find the photos they appear in with
          a selfie. The service is in early access, so features and limits may change. We will give notice before changes that reduce what
          you can do.
        </p>

        <h2>Accounts</h2>
        <p>
          You need to be 18 or older to create an account. Keep your password safe; you are responsible for what happens under your account.
          Tell us straight away if you think someone else has access to it.
        </p>

        <h2>Your content</h2>
        <p>
          You keep all rights to the photos and videos you upload. You give us permission to store, process and display them only as needed to
          run the service for you, including making previews and face data for selfie search.
        </p>
        <p>By uploading, you confirm that:</p>
        <ul>
          <li>You have the right to upload and share the content.</li>
          <li>
            You have told the people in your photos that face search is used, and have their consent where the law requires it. See our{" "}
            <Link href="/privacy">privacy policy</Link>.
          </li>
          <li>The content is legal and does not harm, harass or exploit anyone.</li>
        </ul>

        <h2>Guests</h2>
        <p>
          Guests may use a share link only as the host intended. Do not try to guess PINs, get around access levels, or collect photos of
          people who have not shared them with you.
        </p>

        <h2>Acceptable use</h2>
        <ul>
          <li>No illegal content, and nothing that sexualises, exploits or endangers children.</li>
          <li>No using face search to identify, track or profile people.</li>
          <li>No attempts to break, overload or reverse engineer the hosted service.</li>
          <li>No reselling the hosted service without our written permission.</li>
        </ul>
        <p>We may remove content or suspend accounts that break these rules.</p>

        <h2>Storage, expiry and backups</h2>
        <p>
          Free events expire after a set period, shown to hosts and guests in advance. After expiry, files and face data are deleted. Always
          keep your own copy of your originals; the service is not a backup.
        </p>

        <h2>Open source</h2>
        <p>
          The core software is open source under the GNU AGPL 3.0. That licence governs the code. These terms govern the hosted service at
          this website.
        </p>

        <h2>Disclaimers</h2>
        <p>
          The service is provided &quot;as is&quot;. Face matching is automatic and can miss photos or show a wrong match. We work hard to keep
          things available and safe, but we cannot promise the service will be uninterrupted or error free.
        </p>

        <h2>Liability</h2>
        <p>
          To the extent the law allows, we are not liable for indirect or consequential losses, and our total liability is limited to the
          amount you paid us in the 12 months before the claim.
        </p>

        <h2>Ending your use</h2>
        <p>You can delete events or your account at any time. We may end accounts that break these terms, with notice where possible.</p>

        <h2>Law</h2>
        <p>These terms are governed by the laws of India. Courts in India have jurisdiction over any dispute.</p>

        <h2>Contact</h2>
        <p>
          Questions about these terms: <a href={reach.href}>{reach.label}</a>.
        </p>
      </Prose>
    </>
  );
}
