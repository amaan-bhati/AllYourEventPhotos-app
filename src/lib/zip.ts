import { downloadZip } from "client-zip";
import { getStream } from "./storage";

type Item = { name: string; key: string; date: Date };

/** Streams a zip of stored originals; files are fetched one at a time. */
export function zipResponse(items: Item[], zipName: string): Response {
  const used = new Map<string, number>();
  const unique = (name: string) => {
    const n = used.get(name) ?? 0;
    used.set(name, n + 1);
    if (!n) return name;
    const dot = name.lastIndexOf(".");
    return dot > 0 ? `${name.slice(0, dot)} (${n})${name.slice(dot)}` : `${name} (${n})`;
  };
  async function* files() {
    for (const it of items) {
      yield { name: unique(it.name), lastModified: it.date, input: await getStream(it.key) };
    }
  }
  const res = downloadZip(files());
  return new Response(res.body, {
    headers: {
      "content-type": "application/zip",
      "content-disposition": `attachment; filename="${zipName.replace(/[^\w .-]/g, "_")}.zip"`,
    },
  });
}
