import type { VisualKey } from "./visuals";

export type DocBlock = {
  h: string;
  p?: string[];
  steps?: string[];
  list?: string[];
  code?: string;
  tip?: string;
  table?: [string, string][];
};

export type Doc = {
  slug: string;
  title: string;
  group: (typeof DOC_GROUPS)[number];
  summary: string;
  visual?: VisualKey;
  blocks: DocBlock[];
};

export const DOC_GROUPS = ["Start", "Hosts", "Guests", "Platform"] as const;

export const DOCS: Doc[] = [
  {
    slug: "introduction",
    title: "Introduction",
    group: "Start",
    summary: "What AllYourEventPhotos does, and how the pieces fit together.",
    visual: "match",
    blocks: [
      {
        h: "What it is",
        p: [
          "AllYourEventPhotos is a private way to share event photos. A host uploads every photo and video from an event once. Guests open one link, type a PIN and take a selfie, and get back only the photos they appear in.",
          "It works for any event that ends with a large pile of photos: conferences, college fests, offsites, birthdays, weddings and more.",
        ],
      },
      {
        h: "How it works",
        steps: [
          "The host creates an event, and optionally sub-events for each day or part of it.",
          "The host uploads the photos. Each one is resized for fast browsing and scanned for faces.",
          "The host shares a link and a 4 digit PIN, on WhatsApp or as a QR code.",
          "Guests open the link, enter the PIN and take a selfie. Matching photos come back in seconds.",
        ],
      },
      {
        h: "Two kinds of link",
        table: [
          ["Find my photos", "Selfie search only. Guests see just the photos they are in."],
          ["Full gallery", "Every photo in every sub-event, plus selfie search. For family, organisers or close friends."],
        ],
      },
      { h: "Next", p: ["Follow the quick start to set up your first event in about five minutes."] },
    ],
  },
  {
    slug: "quick-start",
    title: "Quick start",
    group: "Start",
    summary: "From a new account to guests finding their photos, in six steps.",
    visual: "event",
    blocks: [
      {
        h: "Set up your first event",
        steps: [
          "Create an account with your name, email and a password.",
          "Click New event. Give it a name and, if you like, a date.",
          "Open the event and drag your photos and videos into the uploader.",
          "Set the guest page: pick a cover, write a headline and choose a few favourite photos.",
          "Set a 4 digit PIN and click Publish.",
          "Copy the Find my photos link and send it with the PIN, or download the QR code.",
        ],
        tip: "Links do not open until the event is published, so you can upload and set things up in peace.",
      },
      {
        h: "Check it as a guest",
        p: [
          "Use the Guest view button on the event page to see exactly what guests will see. Try a selfie search on yourself before sending the link out.",
        ],
      },
    ],
  },
  {
    slug: "events",
    title: "Events and sub-events",
    group: "Hosts",
    summary: "Organise photos the way the event happened, and control when it goes live.",
    visual: "tree",
    blocks: [
      {
        h: "Events",
        p: [
          "An event is the top level container: its name, date, PIN, share links and guest page. Everything you upload belongs to an event or one of its sub-events.",
        ],
      },
      {
        h: "Sub-events",
        p: [
          "Sub-events split a big event into parts, such as Day 1, Workshops and After party. Guests with the full gallery link can browse each one, and selfie search covers all of them at once.",
          "Each sub-event can also have its own links and PIN, so you can share one part with a smaller group.",
        ],
        tip: "A sub-event without its own cover uses the cover of the event above it.",
      },
      {
        h: "Publishing",
        p: ["Share links only work once an event is published. Unpublish at any time to close the links without deleting anything."],
      },
      {
        h: "Expiry and deletion",
        list: [
          "Free events expire after a set period. The date is shown to you and to guests.",
          "Deleting an event deletes its photos, previews, face data and sub-events. This cannot be undone.",
        ],
      },
    ],
  },
  {
    slug: "uploading",
    title: "Uploading photos",
    group: "Hosts",
    summary: "Supported files, what happens after upload, and how storage is counted.",
    visual: "upload",
    blocks: [
      {
        h: "Supported files",
        table: [
          ["Photos", "HEIC, HEIF, JPG and PNG"],
          ["Videos", "MOV and MP4"],
        ],
        p: ["Upload from a laptop or straight from a phone browser. iPhone HEIC photos work as they are."],
      },
      {
        h: "What happens after upload",
        steps: [
          "The original file is stored untouched.",
          "A small thumbnail and a larger preview are made for fast browsing.",
          "Every face in the photo is detected and added to the event's face index.",
        ],
        p: ["Each photo tile shows its status while this runs, and how many faces were found once it is done."],
      },
      {
        h: "Failed uploads",
        p: ["If a file fails, for example on a weak connection, it is listed under the uploader with the reason. Other files carry on; drop the failed ones in again to retry."],
      },
      {
        h: "Storage",
        p: ["Every account gets 1 GB of free storage during early access. The meter on your dashboard shows what you have used."],
      },
    ],
  },
  {
    slug: "sharing",
    title: "Share links and PIN",
    group: "Hosts",
    summary: "Choose who sees what, send the link, and keep it private.",
    visual: "links",
    blocks: [
      {
        h: "Pick the right link",
        table: [
          ["Find my photos", "Most guests. They only see photos they appear in."],
          ["Full gallery", "Family and organisers. Every photo, every sub-event."],
        ],
      },
      {
        h: "Send it",
        list: [
          "WhatsApp: one tap opens a message with the link ready to send.",
          "QR code: download a print ready PNG for table cards, badges or the last slide.",
          "Anywhere else: copy the link and send the PIN alongside it.",
        ],
      },
      {
        h: "The PIN",
        p: [
          "Every event has a 4 digit PIN. Guests type it once and their phone remembers it. Five wrong guesses lock that guest out for fifteen minutes.",
          "You can change the PIN at any time from the event page.",
        ],
      },
      {
        h: "Rotate a link",
        p: ["If a link spreads further than you wanted, rotate it. The old link stops working straight away and you get a new one to send."],
      },
    ],
  },
  {
    slug: "guest-page",
    title: "Guest page",
    group: "Hosts",
    summary: "The page guests see first: cover, headline, description and a few favourite photos.",
    visual: "guest",
    blocks: [
      {
        h: "Set it up",
        steps: [
          "Open the event and find the Guest page panel.",
          "Pick a cover photo. It is always shown whole, never cropped.",
          "Write a headline and a short description.",
          "Choose up to 8 favourite photos, in the order you want them shown.",
          "Save. The phone preview next to the editor shows the result.",
        ],
      },
      {
        h: "Who can see it",
        p: [
          "The cover, headline, description and favourites are shown to anyone with the link, before the PIN, as a preview of the event. They cannot be downloaded there. Everything else stays behind the PIN.",
        ],
        tip: "Pick favourites you are happy for anyone with the link to see.",
      },
    ],
  },
  {
    slug: "finding-your-photos",
    title: "Finding your photos",
    group: "Guests",
    summary: "For guests: open the link, enter the PIN, take a selfie.",
    visual: "selfie",
    blocks: [
      {
        h: "Steps",
        steps: [
          "Open the link the host sent you. No app or account needed.",
          "Type the 4 digit PIN.",
          "Tap Find me and take a selfie, or pick one from your gallery.",
          "Your photos appear in a few seconds.",
        ],
      },
      {
        h: "Tips for a good match",
        list: [
          "Face the camera in good light.",
          "Take off sunglasses if you can.",
          "One face in the selfie works best.",
          "No results? Try another selfie, or ask the host for the full gallery link.",
        ],
      },
      { h: "Your selfie", p: ["Your selfie is compared in memory and thrown away. It is never stored."] },
    ],
  },
  {
    slug: "downloading",
    title: "Downloading",
    group: "Guests",
    summary: "Save one photo, a few, or all of them at once.",
    visual: "download",
    blocks: [
      {
        h: "Ways to save",
        list: [
          "One photo: open it and tap Save photo (or Download on a computer).",
          "A few: tap Select, pick the photos, then download them together as a zip.",
          "All of them: tap Download all to get every match, or on the full gallery, everything, as one zip.",
        ],
      },
      {
        h: "Quality",
        p: ["Downloads are the original files the host uploaded, not compressed copies."],
        tip: "Events can expire. Save the photos you want to keep before the date shown on the page.",
      },
    ],
  },
  {
    slug: "privacy-and-data",
    title: "Privacy and data",
    group: "Platform",
    summary: "What is stored, what is not, and how deletion works.",
    visual: "privacy",
    blocks: [
      {
        h: "What is stored",
        table: [
          ["Photos and videos", "The originals, plus a thumbnail and a preview of each photo."],
          ["Face data", "512 numbers per detected face, linked to one photo in one event."],
          ["Accounts", "Name, email and a hashed password, for hosts only."],
        ],
      },
      {
        h: "What is not",
        list: ["Guest selfies.", "Names or tags for faces.", "Advertising or tracking cookies."],
      },
      {
        h: "Access",
        p: ["Every event needs its link and PIN. Links to photo files are signed and expire after a few hours, so they cannot be passed around."],
      },
      {
        h: "Deletion",
        p: ["Deleting a photo deletes its face data. Deleting an event deletes everything in it. Read the full privacy policy for details."],
      },
    ],
  },
  {
    slug: "self-hosting",
    title: "Self-hosting",
    group: "Platform",
    summary: "Run the open source core on your own server with Docker.",
    visual: "terminal",
    blocks: [
      {
        h: "Requirements",
        list: [
          "A Linux server with Docker and Docker Compose.",
          "2 CPU cores and 4 GB of RAM is a comfortable start; face detection is the heaviest part.",
          "Disk space for your photos, or any S3 compatible bucket.",
        ],
      },
      {
        h: "Run it",
        code: "git clone https://github.com/amaan-bhati/AllYourEventPhotos-core\ncd AllYourEventPhotos-core\ncp .env.example .env\ndocker compose up -d",
        p: ["Open http://localhost:3000 and create your account. Then set ALLOW_SIGNUP=false so nobody else can sign up."],
      },
      {
        h: "Key settings",
        table: [
          ["APP_URL", "Public URL of the web app, used in share links."],
          ["SESSION_SECRET", "Signs cookies. Generate with openssl rand -hex 32."],
          ["DATABASE_URL", "Postgres with the pgvector extension."],
          ["S3_*", "Any S3 compatible storage: MinIO, R2, S3 or B2."],
          ["FACE_SERVICE_URL", "Where the face service runs."],
          ["FACE_SERVICE_TOKEN", "Shared secret between the web app and the face service."],
          ["MATCH_THRESHOLD", "How similar a face must be to count as a match. Default 0.4."],
          ["ALLOW_SIGNUP", "Set to false after creating your own account."],
        ],
      },
      {
        h: "Production",
        p: [
          "The production compose file adds Caddy for automatic HTTPS. Point two DNS A records, one for the app and one for media, at your server, set APP_DOMAIN and MEDIA_DOMAIN, and start it.",
        ],
        code: "docker compose -f docker-compose.prod.yml up -d",
      },
      {
        h: "Licence",
        p: ["The core is AGPL 3.0. You can use and change it freely. If you offer it to others as a service, you must share your changes."],
      },
    ],
  },
  {
    slug: "troubleshooting",
    title: "Troubleshooting",
    group: "Platform",
    summary: "Fixes for the questions that come up most.",
    blocks: [
      {
        h: "The link says the event is not published",
        p: ["The host has not published it yet, or has unpublished it. Ask them to click Publish on the event page."],
      },
      {
        h: "Too many attempts",
        p: ["Five wrong PINs lock that device out for fifteen minutes. Wait, then check the PIN with the host."],
      },
      {
        h: "No photos found",
        list: [
          "Retake the selfie facing the camera in good light.",
          "Photos may still be processing if they were uploaded in the last few minutes.",
          "Faces that are very small, turned away or covered can be missed. Ask the host for the full gallery link.",
        ],
      },
      {
        h: "An upload failed",
        p: ["Drop the file into the uploader again. Very large videos need a steady connection; a laptop on Wi-Fi works best."],
      },
    ],
  },
];

export const findDoc = (slug: string) => DOCS.find((d) => d.slug === slug);
export const anchor = (h: string) => h.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
