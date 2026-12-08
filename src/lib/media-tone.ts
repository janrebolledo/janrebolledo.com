import sharp from "sharp";

type MediaTone = "dark" | "light";

const toneCache = new Map<string, Promise<MediaTone>>();

export function getMediaTone(source?: string): Promise<MediaTone> {
  if (!source) return Promise.resolve("light");

  const cached = toneCache.get(source);
  if (cached) return cached;

  const tone = fetch(source, { signal: AbortSignal.timeout(8_000) })
    .then(async (response): Promise<MediaTone> => {
      if (!response.ok) return "light";

      const { channels } = await sharp(Buffer.from(await response.arrayBuffer()))
        .toColourspace("srgb")
        .resize(32, 32, { fit: "fill" })
        .extract({ left: 0, top: 22, width: 32, height: 10 })
        .stats();

      const [red, green, blue] = channels;
      const luminance =
        (0.2126 * red.mean + 0.7152 * green.mean + 0.0722 * blue.mean) / 255;
      return luminance < 0.75 ? "dark" : "light";
    })
    .catch((): MediaTone => "light");

  toneCache.set(source, tone);
  return tone;
}
