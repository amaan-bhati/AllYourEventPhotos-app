import type { Metadata } from "next";
import { PageHero, Prose } from "@/app-ext/site/blocks";
import { contact } from "@/app-ext/site/config";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What AllYourEventPhotos collects, how face data is handled, how long things are kept and how to get them deleted.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  const reach = contact();
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy policy" lead="Last updated 28 December 2026. Plain language first, because photos and faces deserve it." />
      <Prose>
        <h2>The short version</h2>
        <ul>
          <li>We only use your photos and face data to run your event. Never for ads, never sold, never used to train AI.</li>
          <li>Guest selfies are compared in memory and thrown away. They are never stored.</li>
          <li>Delete an event and its files, previews and face records are deleted with it.</li>
          <li>No advertising or tracking cookies.</li>
        </ul>

        <h2>Who we are</h2>
        <p>
          AllYourEventPhotos (&quot;we&quot;, &quot;us&quot;) runs this website and the event photo sharing service. We are based in India. For
          anything in this policy, reach us at <a href={reach.href}>{reach.label}</a>.
        </p>

        <h2>What we collect</h2>
        <p>
          <strong>Hosts</strong> (people who create events): your name, email address and a hashed password (we never see or store the
          password itself). Everything you upload: photos, videos, event names, dates, descriptions and the guest page you set up.
        </p>
        <p>
          <strong>Face data</strong>: when a photo is uploaded, we detect the faces in it and turn each face into a list of 512 numbers (an
          embedding). It is linked only to that photo and event. It does not contain a name and is never matched against anything outside
          the event.
        </p>
        <p>
          <strong>Guests</strong> (people who open a share link): no account and no profile. If you use selfie search, your selfie is sent to
          our server, compared with the event&apos;s face data in memory, and discarded. We set a cookie that remembers you entered the PIN
          for that link. If someone enters a wrong PIN, we keep a short record of the attempt and the IP address it came from, so we can block
          guessing for fifteen minutes.
        </p>
        <p>
          <strong>Technical data</strong>: like most websites, our servers log basic request data such as IP address, browser type and time.
          These logs are used to keep the service secure and working, and are kept for a short period.
        </p>

        <h2>How we use it</h2>
        <ul>
          <li>To store and show your event, its photos and its guest page.</li>
          <li>To let guests find the photos they appear in.</li>
          <li>To keep accounts and events secure, for example by limiting PIN guesses.</li>
          <li>To contact you about your account or important changes to the service.</li>
        </ul>
        <p>We do not sell personal data, show ads, build advertising profiles or use your photos or faces to train models.</p>

        <h2>Face data and consent</h2>
        <p>
          Face data is created only so that guests can search an event with a selfie. Hosts decide what is uploaded and who receives the link,
          so hosts are responsible for letting the people in their photos know that face search is used, and for getting consent where the
          law requires it. Anyone who appears in an event can ask the host, or us, to remove a photo and the face data made from it.
        </p>

        <h2>Cookies</h2>
        <ul>
          <li>
            <strong>Session</strong>: keeps hosts signed in.
          </li>
          <li>
            <strong>Event access</strong>: remembers that a guest entered the PIN for a link.
          </li>
          <li>
            <strong>Theme</strong>: remembers dark or light mode.
          </li>
        </ul>
        <p>All of these are needed for the site to work. There are no analytics, advertising or third party tracking cookies.</p>

        <h2>Who else handles data</h2>
        <p>
          We use service providers for hosting, database and file storage. They process data only on our instructions and only to run the
          service. We may disclose data if the law requires it. We never sell or rent it.
        </p>

        <h2>How long we keep it</h2>
        <ul>
          <li>Event photos, previews and face data: until the host deletes the event, or the event reaches its expiry date.</li>
          <li>Selfies: not kept at all.</li>
          <li>Failed PIN attempt records: a few days at most.</li>
          <li>Account details: until you delete your account.</li>
        </ul>

        <h2>Security</h2>
        <p>
          Passwords and PINs are stored as salted hashes. Every event sits behind a share link and a PIN. Links to photo files are signed and
          expire after a few hours. Traffic is encrypted with HTTPS. No system is perfectly secure, and we will tell affected users promptly if
          something goes wrong.
        </p>

        <h2>Your rights</h2>
        <p>
          You can ask to access, correct or delete your personal data, withdraw consent, or raise a grievance, including under India&apos;s
          Digital Personal Data Protection Act, 2023. Write to <a href={reach.href}>{reach.label}</a> and we will reply within 30 days.
        </p>

        <h2>Children</h2>
        <p>
          Host accounts are for people aged 18 and over. Events often include children, so hosts should share links with care, prefer the
          selfie only link, and remove any photo on request.
        </p>

        <h2>Changes</h2>
        <p>
          If we change this policy in a way that matters, we will update the date above and tell hosts by email before it takes effect.
        </p>
      </Prose>
    </>
  );
}
