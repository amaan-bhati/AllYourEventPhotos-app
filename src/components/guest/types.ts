export type GuestPhoto = {
  id: string;
  kind: "image" | "video";
  width?: number | null;
  height?: number | null;
  urls: { thumb: string; preview: string; download: string };
};

export type Meta = {
  name: string;
  level: "match" | "full";
  locked: boolean;
  current?: { id: string; name: string; description: string | null; eventDate: string | null };
  breadcrumb?: { id: string; name: string }[];
  children?: { id: string; name: string }[];
};

/** Posts a form so the browser saves the zip without holding it in memory. */
export function downloadZip(photos: GuestPhoto[], name: string) {
  const items = photos.map((p) => {
    const u = new URL(p.urls.download, location.origin);
    return { id: p.id, exp: Number(u.searchParams.get("exp")), sig: u.searchParams.get("sig") };
  });
  const form = document.createElement("form");
  form.method = "POST";
  form.action = "/api/zip";
  for (const [k, v] of Object.entries({ items: JSON.stringify(items), name })) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = k;
    input.value = v;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
  form.remove();
}
