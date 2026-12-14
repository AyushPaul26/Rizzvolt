// Retain the old import path during migration. Only Openverse CC0 Wikimedia Commons results are accepted.
import { File, Paths } from "expo-file-system";
import { disk } from "../../store/useAppStore";
import { useOnline } from "../online/store";
import { request, ServiceError } from "../online/request";
export type Hit = {
  id: number;
  width: number;
  height: number;
  score: number;
  webformatURL: string;
  largeImageURL: string;
  user: string;
  pageURL: string;
};
const isImage = (uri: string) =>
  /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/[a-f0-9]\/[a-f0-9]{2}\/[^/?#\\]+\.jpe?g$/i.test(
    uri,
  ) && !/%2f|%5c/i.test(uri);
export const suggestions = [
  "Ronaldo",
  "Naruto",
  "One Piece",
  "Cars",
  "Aesthetic",
  "Aurora",
  "Sunset",
  "Mountains",
  "Cats",
  "Moon",
  "Ocean",
  "Cherry blossoms",
];
const presets: Record<string, string> = {
  ronaldo: "Cristiano Ronaldo",
  cars: "sports car",
  aurora: "aurora borealis",
  mountains: "mountain landscape",
};
function relevant(query: string, title: string) {
  if (
    /\bsigns?\b|signage|boulevard|avenue|street|swimsuit|underwear|sketches|tablet describing|not aurora|postcard|billboard|advertising|exterior of|map of|diagram|document|\bhand\b/i.test(
      title,
    )
  )
    return false;
  switch (query.toLowerCase()) {
    case "sports car":
      return /\b(car|porsche|ferrari|lamborghini|bmw|audi)\b/i.test(title);
    case "naruto":
      return /naruto/i.test(title) && /cosplay|ninja|anime/i.test(title);
    case "one piece":
      return /one piece/i.test(title) && /cosplay|anime|luffy/i.test(title);
    case "cristiano ronaldo":
      return /ronaldo/i.test(title);
    default:
      return true;
  }
}
export function selectResults(data: unknown, query = ""): Hit[] {
  const results = (data as { results?: unknown })?.results;
  if (!Array.isArray(results))
    throw new ServiceError("Search returned an unexpected response.");
  const seen = new Set<number>();
  return results
    .flatMap((item) => {
      if (
        !item ||
        !Number.isInteger(item.width) ||
        !Number.isInteger(item.height) ||
        item.width < 1080 ||
        item.height < 1440 ||
        item.filesize > 12000000 ||
        item.width * item.height > 32000000 ||
        !relevant(query, String(item.title)) ||
        item.width / item.height < 0.42 ||
        item.width / item.height > 0.8 ||
        /\b(screenshots?|banners?|logos?|memes?|collages?|posters?|flyers?|watermarks?|advertisements?|mockups?|products?|desktop|quotes?|typography|text)\b/i.test(
          item.title ?? "",
        ) ||
        item.source !== "wikimedia" ||
        item.license !== "cc0" ||
        item.mature !== false ||
        typeof item.url !== "string" ||
        typeof item.foreign_landing_url !== "string" ||
        !isImage(item.url) ||
        !/^https:\/\/commons\.wikimedia\.org\/w\/index\.php\?curid=\d+$/.test(
          item.foreign_landing_url,
        )
      )
        return [];
      const id = Number(item.foreign_landing_url.split("=")[1]);
      if (seen.has(id)) return [];
      seen.add(id);
      return [
        {
          id,
          width: item.width,
          height: item.height,
          score:
            Math.min(item.height, 3840) / 3840 -
            Math.abs(item.width / item.height - 9 / 16) * 3,
          webformatURL:
            item.url.replace("/commons/", "/commons/thumb/") +
            "/500px-" +
            item.url.split("/").pop(),
          largeImageURL: item.url,
          user:
            typeof item.creator === "string"
              ? item.creator.replace(/<[^>]+>/g, "").slice(0, 55)
              : "Photographer",
          pageURL: item.foreign_landing_url,
        },
      ];
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
}
export async function photos(input: string): Promise<Hit[]> {
  const subject = input.trim().slice(0, 80);
  const query = Object.hasOwn(presets, subject.toLowerCase())
    ? presets[subject.toLowerCase()]
    : subject.replace(/\s+wallpapers?$/i, "");
  if (!query || !useOnline.getState().images) return [];
  const cached = disk.getString("archtin.search");
  if (cached) {
    try {
      const latest = JSON.parse(cached);
      if (latest.query === query && Date.now() - latest.at < 86400000)
        return selectResults(latest.data, query);
    } catch {
      disk.remove("archtin.search");
    }
  }
  const data = await request(
    "https://api.openverse.org/v1/images/?license=cc0&source=wikimedia&aspect_ratio=tall&size=large&mature=false&page_size=20&q=" +
      encodeURIComponent(query),
    (r) => r.json(),
  );
  if (!useOnline.getState().images) return [];
  const hits = selectResults(data, query);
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
