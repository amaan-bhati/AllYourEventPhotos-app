import {
  Aperture,
  Building2,
  Camera,
  FolderTree,
  GraduationCap,
  Heart,
  LayoutPanelTop,
  Link2,
  ScanFace,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

import type { VisualKey } from "./visuals";

export type Item = { title: string; body: string; visual?: VisualKey; href?: string };
export type Faq = { q: string; a: string };

export type Feature = {
  slug: string;
  name: string;
  icon: LucideIcon;
  /** One line for menus and cards. */
  blurb: string;
  eyebrow: string;
  title: string;
  lead: string;
  steps: Item[];
  highlights: Item[];
  faqs: Faq[];
  /** Hero visual. */
  visual: VisualKey;
};

export type UseCase = {
  slug: string;
  name: string;
  icon: LucideIcon;
  blurb: string;
  title: string;
  lead: string;
  visual: VisualKey;
  pains: Item[];
  how: Item[];
  features: string[];
  faqs: Faq[];
};

export const FEATURES: Feature[] = [
  {
    slug: "events",
    name: "Events and sub-events",
    icon: FolderTree,
    blurb: "One home for the whole shoot, sorted by day.",
    eyebrow: "Events",
    title: "Organise a multi day event the way it happened.",
    lead: "Create an event, add sub-events like Day 1, Workshops and the Awards night, and drop the whole shoot in. Every photo lands in the right place, and guests browse it the same way.",
    visual: "tree",
    steps: [
      { title: "Create the event", body: "Give it a name and a date. You get a PIN and two share links straight away.", visual: "event" },
      { title: "Add sub-events", body: "Split it into days or moments. Each one can have its own links and PIN.", visual: "upload" },
      { title: "Upload everything", body: "Drag in the full folder from the photographer. Thumbnails and previews are made for you.", visual: "process" },
    ],
    highlights: [
      { title: "Phone and camera formats", body: "HEIC, JPG and PNG photos, plus MOV and MP4 videos." },
      { title: "Originals untouched", body: "Guests browse fast previews and download the full quality file." },
      { title: "Live progress", body: "See upload speed, time left and any file that needs a retry." },
      { title: "Storage at a glance", body: "A meter shows how much of your space each event uses." },
      { title: "Publish when ready", body: "Links stay closed until you publish, so nobody sees a half upload." },
      { title: "Delete means delete", body: "Removing an event removes every file and face record with it." },
    ],
    faqs: [
      { q: "How many sub-events can I add?", a: "As many as you need. Most events have two to six: one per day, track or function." },
      { q: "Can I upload from my phone?", a: "Yes. The uploader works in mobile browsers and accepts HEIC photos straight from an iPhone." },
      { q: "Do photos lose quality?", a: "No. The original file is stored as is. Smaller copies are only used for browsing." },
    ],
  },
  {
    slug: "sharing",
    name: "Share links and PIN",
    icon: Link2,
    blurb: "Two links per event, a PIN, QR and WhatsApp.",
    eyebrow: "Sharing",
    title: "One link for everyone, and you decide what they see.",
    lead: "Every event gets two links. Most guests get the selfie only link and see just their own photos. Family gets the full gallery. A four digit PIN keeps strangers out.",
    visual: "chat",
    steps: [
      { title: "Pick a link", body: "Find my photos for guests, Full gallery for family and close friends.", visual: "links" },
      { title: "Send it anywhere", body: "WhatsApp in one tap, or print the QR code on a card at the venue.", visual: "qr" },
      { title: "Guests type the PIN", body: "No app and no account. The PIN is remembered on their phone.", visual: "pin" },
    ],
    highlights: [
      { title: "Two access levels", body: "Selfie only, or every photo across every sub-event." },
      { title: "Brute force protection", body: "Five wrong PINs lock that guest out for fifteen minutes." },
      { title: "Rotate any time", body: "Leaked link? Make a new one and the old link stops working." },
      { title: "QR code download", body: "A print ready PNG for table cards, invites and screens." },
      { title: "WhatsApp ready", body: "Share with a message that already has the link and PIN." },
      { title: "Per sub-event links", body: "Share only the Awards night with one team if you like." },
    ],
    faqs: [
      { q: "Can I change the PIN?", a: "Yes, from the event page. Guests who already unlocked keep access until it expires." },
      { q: "What happens if someone forwards the link?", a: "They still need the PIN. If it spreads too far, rotate the link and send the new one." },
      { q: "Do guests need to install anything?", a: "No. It is a web page that works in any phone browser." },
    ],
  },
  {
    slug: "face-detection",
    name: "Face detection",
    icon: ScanFace,
    blurb: "Every face in every photo, found and indexed.",
    eyebrow: "Face detection",
    title: "Every face in every photo, found while you upload.",
    lead: "As photos arrive, each one is scanned for faces. Every face becomes a compact numeric signature that can be compared, never a tag, a name or a profile.",
    visual: "face",
    steps: [
      { title: "Upload", body: "Photos are queued for processing as soon as they land.", visual: "process" },
      { title: "Detect", body: "Each photo is scanned for faces, including groups and candid shots.", visual: "crowd" },
      { title: "Index", body: "Each face is stored as a 512 number vector, linked only to that event.", visual: "vector" },
    ],
    highlights: [
      { title: "Works on group photos", body: "Stage shots and crowded dance floors are scanned face by face." },
      { title: "No names, no tags", body: "Faces are never labelled or linked to anyone's identity." },
      { title: "Scoped to the event", body: "A face index is never searched across other events or accounts." },
      { title: "Status on every tile", body: "See which photos are processed, and how many faces each has." },
      { title: "Self-host it", body: "Run the face service on your own server with the open source core." },
      { title: "Gone on delete", body: "Deleting a photo or event deletes its face records too." },
    ],
    faqs: [
      { q: "Do you recognise who people are?", a: "No. The system only answers one question: which photos contain a face like this selfie." },
      { q: "How long does processing take?", a: "Usually a few seconds per photo. Large uploads are worked through in the background." },
      { q: "Are videos scanned?", a: "Videos are stored and shared, but face search works on photos." },
    ],
  },
  {
    slug: "selfie-search",
    name: "Selfie search",
    icon: Camera,
    blurb: "One selfie, every photo you are in.",
    eyebrow: "Selfie search",
    title: "One selfie. Every photo you are in.",
    lead: "Guests open the link, take a selfie and get back only the photos they appear in, ready to save. No scrolling through four thousand photos to find three.",
    visual: "match",
    steps: [
      { title: "Open the link", body: "On their phone, from WhatsApp or a QR code.", visual: "chat" },
      { title: "Take a selfie", body: "The camera opens right in the browser. Good light helps.", visual: "selfie" },
      { title: "Save the photos", body: "Pick a few or download them all in one go.", visual: "download" },
    ],
    highlights: [
      { title: "Selfies are not kept", body: "The selfie is compared in memory and thrown away." },
      { title: "Seconds, not minutes", body: "Results come back while the guest is still holding the phone." },
      { title: "Across sub-events", body: "One search covers every day of the event the link opens." },
      { title: "Select and download", body: "Save one, a handful, or everything as a single zip." },
      { title: "Helpful when empty", body: "No match? Guests get tips for a better selfie and can retry." },
      { title: "Works on any phone", body: "No app. Modern iPhone and Android browsers are supported." },
    ],
    faqs: [
      { q: "Is my selfie stored?", a: "No. It is used for one comparison and never written to storage." },
      { q: "What if I wore sunglasses or a hat?", a: "Matching usually still works. A clear, front facing selfie gives the best results." },
      { q: "Can I find photos of someone else?", a: "Only with a photo of their face. The selfie only link never shows the full gallery." },
    ],
  },
  {
    slug: "guest-page",
    name: "Guest page",
    icon: LayoutPanelTop,
    blurb: "A cover, a headline and your best shots, before the PIN.",
    eyebrow: "Guest page",
    title: "A page guests want to open, not a folder.",
    lead: "Pick a cover photo, write a headline and a line about the day, and choose up to eight favourite photos. Guests see it the moment they open the link, even before the PIN.",
    visual: "guest",
    steps: [
      { title: "Choose a cover", body: "Shown whole at its own shape, never cropped.", visual: "cover" },
      { title: "Write a headline", body: "The event name, the occasion, a line about the day.", visual: "headline" },
      { title: "Pick favourites", body: "Up to eight photos for a first glimpse, in the order you choose.", visual: "pick" },
    ],
    highlights: [
      { title: "Made for phones", body: "Most guests open it on a phone, so it is designed there first." },
      { title: "Live preview", body: "See the guest view in a phone frame while you edit." },
      { title: "Masonry gallery", body: "Photos keep their shape in a Pinterest style layout." },
      { title: "Swipe to browse", body: "Full screen viewer with swipe and save on mobile." },
      { title: "No downloads before PIN", body: "The glimpse is view only. Everything else stays locked." },
      { title: "Dark and light", body: "Dark by default, with a light mode one tap away." },
    ],
    faqs: [
      { q: "Is the guest page public?", a: "The cover, headline and chosen photos are visible to anyone with the link. Everything else needs the PIN." },
      { q: "Do sub-events need their own cover?", a: "No. A sub-event uses the parent event's cover until you set its own." },
      { q: "Can I change it later?", a: "Yes. Edits show up for guests within a minute." },
    ],
  },
  {
    slug: "privacy-security",
    name: "Privacy and security",
    icon: ShieldCheck,
    blurb: "Signed links, no stored selfies, real deletion.",
    eyebrow: "Privacy and security",
    title: "Faces are personal. The defaults treat them that way.",
    lead: "Event photos are some of the most personal files people share. Every default here is chosen to keep them with the people who were there.",
    visual: "privacy",
    steps: [
      { title: "Private by default", body: "Nothing is listed or indexed. Every event needs its link and PIN.", visual: "pin" },
      { title: "Short lived access", body: "Photo URLs are signed and stop working after a few hours.", visual: "expiry" },
      { title: "Clean exit", body: "Delete an event and every file and face record goes with it.", visual: "delete" },
    ],
    highlights: [
      { title: "Selfies are not saved", body: "Matched in memory, then discarded." },
      { title: "Signed media URLs", body: "Links to files expire, so they cannot be hot linked." },
      { title: "PIN lockout", body: "Repeated wrong guesses are locked out for fifteen minutes." },
      { title: "Events expire", body: "Free events close on a date that guests can see in advance." },
      { title: "No ads, no tracking", body: "No ad pixels and no selling of data, ever." },
      { title: "Open source", body: "Anyone can read the code that handles your photos." },
    ],
    faqs: [
      { q: "Who can see my photos?", a: "Only people with a link and its PIN, and only at the access level of that link." },
      { q: "Do you train AI on my photos?", a: "No. Photos and face data are used only to run your event." },
      { q: "Can I get everything deleted?", a: "Yes. Deleting an event or your account removes the files and face records." },
    ],
  },
];

export const USE_CASES: UseCase[] = [
  {
    slug: "weddings",
    name: "Weddings",
    icon: Heart,
    blurb: "Haldi to reception, every guest gets their photos.",
    title: "Every wedding guest gets every photo they are in.",
    lead: "Indian weddings run for days and produce thousands of photos. Instead of one huge Drive folder, give guests a link that finds their own photos from every function.",
    visual: "functions",
    pains: [
      { title: "The 4,000 photo folder", body: "Nobody scrolls it. Most guests never find their photos." },
      { title: "WhatsApp compression", body: "Photos shared in groups lose quality and get lost in chat." },
      { title: "Everyone asks the couple", body: "Weeks of 'please send my photos' messages after the wedding." },
    ],
    how: [
      { title: "A sub-event per function", body: "Haldi, Mehendi, Sangeet, Wedding and Reception, each sorted.", visual: "functions" },
      { title: "A cover worth opening", body: "Your names, a favourite photo and a few highlights up front.", visual: "guest" },
      { title: "QR on the tables", body: "Guests scan at the venue and come back when photos are ready.", visual: "qr" },
      { title: "Family gets everything", body: "Send the full gallery link to close family only.", visual: "links" },
    ],
    features: ["events", "selfie-search", "guest-page", "sharing"],
    faqs: [
      { q: "Can the photographer upload directly?", a: "Yes. Share your login with them or have them create the event and hand it over." },
      { q: "Will elderly relatives manage?", a: "If they can open a WhatsApp link, they can use it. No app, no account." },
    ],
  },
  {
    slug: "photographers",
    name: "Photographers",
    icon: Aperture,
    blurb: "Deliver a gallery clients love, without the support calls.",
    title: "Deliver galleries your clients actually share.",
    lead: "Hand over a branded looking guest page instead of a drive link. Every guest finds their own photos, so your clients stop forwarding requests to you.",
    visual: "guest",
    pains: [
      { title: "Delivery is clunky", body: "Drive links and hard disks do not show your work at its best." },
      { title: "Endless requests", body: "Guests ask your client, your client asks you, for the same photos." },
      { title: "Your work gets compressed", body: "Photos travel through chat apps and lose quality." },
    ],
    how: [
      { title: "Upload the full set", body: "Originals stay untouched, previews load fast.", visual: "upload" },
      { title: "Curate the first glimpse", body: "Choose the cover and eight hero shots guests see first.", visual: "pick" },
      { title: "One link per client", body: "Each client gets their own event, PIN and expiry.", visual: "links" },
      { title: "Guests self serve", body: "Selfie search answers 'where are my photos' for you.", visual: "match" },
    ],
    features: ["guest-page", "events", "selfie-search", "privacy-security"],
    faqs: [
      { q: "Can I run several clients from one account?", a: "Yes. Each client is a separate event with its own links and PIN." },
      { q: "Can I self-host for my studio?", a: "Yes. The core is open source and runs with one Docker command." },
    ],
  },
  {
    slug: "corporate-events",
    name: "Corporate events",
    icon: Building2,
    blurb: "Conferences, offsites and launches, shared in minutes.",
    title: "Conference photos in every attendee's hands the same week.",
    lead: "Attendees want their photo on stage or at the booth for LinkedIn. Give them one link at the closing session and let them find themselves.",
    visual: "qr",
    pains: [
      { title: "Photos sit on a shared drive", body: "Attendees never see them, so the coverage goes to waste." },
      { title: "Privacy concerns", body: "Open galleries expose every attendee to everyone." },
      { title: "Slow turnaround", body: "By the time photos are sorted, nobody is posting anymore." },
    ],
    how: [
      { title: "A sub-event per day or track", body: "Day 1, Day 2, Workshops, Party, all in one place.", visual: "tree" },
      { title: "Selfie only link", body: "Attendees see only the photos they are in.", visual: "links" },
      { title: "QR on the screen", body: "Put the code on the final slide or badge.", visual: "qr" },
      { title: "Expiry built in", body: "Access closes on its own after the event.", visual: "expiry" },
    ],
    features: ["sharing", "selfie-search", "privacy-security", "events"],
    faqs: [
      { q: "Can we keep attendees from browsing everyone?", a: "Yes. Share only the selfie only link." },
      { q: "Can marketing get every photo?", a: "Yes. Give the team the full gallery link and PIN." },
    ],
  },
  {
    slug: "schools-colleges",
    name: "Schools and colleges",
    icon: GraduationCap,
    blurb: "Fests, convocations and sports days, without the chaos.",
    title: "Fest and convocation photos, found by the students in them.",
    lead: "Hundreds of students, thousands of photos and one photography club. Share one link and every student finds their own moments.",
    visual: "match",
    pains: [
      { title: "Giant albums", body: "Nobody finds themselves in a 3,000 photo upload." },
      { title: "Parents want copies", body: "Convocation photos get requested for weeks." },
      { title: "Student privacy", body: "Public albums are not right for everyone." },
    ],
    how: [
      { title: "A sub-event per day", body: "Inauguration, Pro night, Sports day, all sorted.", visual: "tree" },
      { title: "Selfie search", body: "Students and parents find their photos in seconds.", visual: "selfie" },
      { title: "PIN protected", body: "Only people with the PIN get in.", visual: "pin" },
      { title: "Auto expiry", body: "Galleries close after the season on their own.", visual: "expiry" },
    ],
    features: ["selfie-search", "events", "sharing", "privacy-security"],
    faqs: [
      { q: "Can the photography club manage it?", a: "Yes. Any member with the login can upload and manage events." },
      { q: "Is it suitable for minors?", a: "Keep links PIN protected and share the selfie only link with students." },
    ],
  },
];

export const findFeature = (slug: string) => FEATURES.find((f) => f.slug === slug);
export const findUseCase = (slug: string) => USE_CASES.find((u) => u.slug === slug);

export const COMPANY_LINKS = [
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/open-source", label: "Open source" },
  { href: "/docs", label: "Docs" },
];

export const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Terms of use" },
];

export const SITE_FAQS: Faq[] = [
  {
    q: "What is AllYourEventPhotos?",
    a: "A private way to share event photos. Upload the whole event once, share one link with a PIN, and guests take a selfie to get only the photos they are in.",
  },
  { q: "Do guests need an app or an account?", a: "No. Guests open a link in their phone browser, type the PIN and take a selfie." },
  { q: "Is my selfie stored?", a: "No. A selfie is compared in memory and discarded. It is never written to storage." },
  {
    q: "Who can see the photos?",
    a: "Only people with the link and its PIN. The selfie only link shows guests just their own photos. The full gallery link shows everything.",
  },
  { q: "Which file types are supported?", a: "HEIC, JPG and PNG photos, and MOV and MP4 videos." },
  {
    q: "How much does it cost?",
    a: "It is free during early access, with 1 GB of storage per account. Paid plans for larger events will come later.",
  },
  { q: "How long do photos stay up?", a: "Free events expire after a set period. Guests can see the date and download before then." },
  {
    q: "Can I run it myself?",
    a: "Yes. The core is open source under AGPL 3.0 and runs on your own server with one Docker command.",
  },
  { q: "Do you use my photos to train AI?", a: "No. Photos and face data are only used to run your event, and are deleted with it." },
];
