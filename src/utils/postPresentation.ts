import type { CollectionEntry } from "astro:content";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { SITE } from "@/config";

dayjs.extend(utc);
dayjs.extend(timezone);

const assetImages = import.meta.glob<string>("/src/assets/images/*", {
  eager: true,
  query: "?url",
  import: "default",
});

export interface PostImage {
  src: string;
  isSvg: boolean;
}

/**
 * Resolve a post's cover image from frontmatter `ogImage` or its first markdown image.
 */
export function resolvePostImage(
  post: CollectionEntry<"blog">
): PostImage | undefined {
  const { ogImage } = post.data;

  if (typeof ogImage === "string" && ogImage.trim()) {
    return {
      src: ogImage,
      isSvg: ogImage.toLowerCase().split("?")[0].endsWith(".svg"),
    };
  }

  if (ogImage && typeof ogImage === "object" && "src" in ogImage && ogImage.src) {
    return {
      src: ogImage.src,
      isSvg: ogImage.src.toLowerCase().split("?")[0].endsWith(".svg"),
    };
  }

  const body = post.body ?? "";
  const imageSource = body.match(/!\[[^\]]*\]\((?:<)?([^)>]+)(?:>)?\)/)?.[1];
  if (!imageSource) return undefined;

  if (/^https?:\/\//i.test(imageSource) || imageSource.startsWith("/")) {
    return {
      src: imageSource,
      isSvg: imageSource.toLowerCase().split("?")[0].endsWith(".svg"),
    };
  }

  const imageName = decodeURIComponent(imageSource.split("/").pop() ?? "");
  if (!imageName) return undefined;

  const matched = Object.entries(assetImages).find(([path]) =>
    decodeURIComponent(path).endsWith(`/${imageName}`)
  )?.[1];

  if (!matched) return undefined;

  return {
    src: matched,
    isSvg: imageName.toLowerCase().endsWith(".svg"),
  };
}

export interface FormattedPostDates {
  pubDateText: string;
  modDateText: string | undefined;
  hasUpdate: boolean;
  pubIso: string;
  modIso: string | undefined;
}

/**
 * Format creation and optional update dates as dot-separated `YYYY.MM.DD`.
 */
export function formatPostDates(
  pubDatetime: string | Date,
  modDatetime?: string | Date | null,
  postTimezone?: string
): FormattedPostDates {
  const tz = postTimezone || SITE.timezone;
  const pub = dayjs(pubDatetime).tz(tz);
  const pubDateText = pub.format("YYYY.MM.DD");

  if (!modDatetime) {
    return {
      pubDateText,
      modDateText: undefined,
      hasUpdate: false,
      pubIso: pub.toISOString(),
      modIso: undefined,
    };
  }

  const mod = dayjs(modDatetime).tz(tz);
  const modDateText = mod.format("YYYY.MM.DD");
  const hasUpdate = mod.valueOf() > pub.valueOf() && modDateText !== pubDateText;

  return {
    pubDateText,
    modDateText: hasUpdate ? modDateText : undefined,
    hasUpdate,
    pubIso: pub.toISOString(),
    modIso: hasUpdate ? mod.toISOString() : undefined,
  };
}
