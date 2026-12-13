// Retain the old import path during migration. Only Openverse CC0 Flickr results are accepted.
import { File, Paths } from "expo-file-system";
import { disk } from "../../store/useAppStore";
import { useOnline } from "../online/store";
import { request, ServiceError } from "../online/request";
export type Hit = {
  id: number;
  webformatURL: string;
  largeImageURL: string;
  user: string;
  pageURL: string;
};
const isImage = (uri: string) =>
  /^https:\/\/live\.staticflickr\.com\/\d+\/\d+_[a-z0-9_]+\.jpg$/i.test(uri);
export function selectResults(data: unknown): Hit[] {
  const results = (data as { results?: unknown })?.results;
  if (!Array.isArray(results))
    throw new ServiceError("Search returned an unexpected response.");
  return results.flatMap((item) => {
    if (
      !item ||
      item.source !== "flickr" ||
      item.license !== "cc0" ||
      item.mature ||
      typeof item.url !== "string" ||
      typeof item.foreign_landing_url !== "string" ||
      !isImage(item.url) ||
      !/^https:\/\/www\.flickr\.com\/photos\/[\w@-]+\/\d+\/?$/.test(
        item.foreign_landing_url,
      )
    )
      return [];
    return [
      {
        id: Number(item.url.split("/").pop().split("_")[0]),
        webformatURL: item.url,
        largeImageURL: item.url,
        user: typeof item.creator === "string" ? item.creator : "Photographer",
        pageURL: item.foreign_landing_url,
      },
    ];
  });
}
export async function photos(input: string): Promise<Hit[]> {
  const query = input.trim().slice(0, 80);
  if (!query || !useOnline.getState().images) return [];
  const cached = disk.getString("archtin.search");
  if (cached) {
    try {
      const latest = JSON.parse(cached);
      if (latest.query === query && Date.now() - latest.at < 86400000)
        return selectResults(latest.data);
    } catch {
      disk.remove("archtin.search");
    }
  }
  const data = await request(
    "https://api.openverse.org/v1/images/?license=cc0&source=flickr&category=photograph&mature=false&page_size=20&q=" +
      encodeURIComponent(query),
    (r) => r.json(),
  );
  if (!useOnline.getState().images) return [];
  const hits = selectResults(data);
  disk.set("archtin.search", JSON.stringify({ at: Date.now(), query, data }));
  return hits;
}
export async function savePhoto(uri: string) {
  const dest = new File(
    Paths.document,
    "background-" +
      Date.now() +
      "-" +
      Math.random().toString(36).slice(2) +
      ".jpg",
  );
  try {
    if (uri.startsWith("https://")) {
      if (!isImage(uri) || !useOnline.getState().images)
        throw new ServiceError("Enable online image search first.");
      const bytes = await request(uri, async (r) => {
        if (
          !r.headers.get("content-type")?.startsWith("image/jpeg") ||
          Number(r.headers.get("content-length")) > 12000000
        )
          throw new ServiceError("This image is unsupported or too large.");
        const data = new Uint8Array(await r.arrayBuffer());
        if (data.length > 12000000 || data[0] !== 255 || data[1] !== 216)
          throw new ServiceError("Invalid image.");
        return data;
      });
      dest.create();
      dest.write(bytes);
    } else new File(uri).copy(dest);
    return dest.uri;
  } catch (error) {
    if (dest.exists) dest.delete();
    throw error;
  }
}
