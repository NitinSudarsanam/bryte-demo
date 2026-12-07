function parseStringList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string") return item.trim();
        if (item && typeof item === "object") {
          const o = item as Record<string, unknown>;
          const text = o.word ?? o.title ?? o.value ?? o.text;
          return typeof text === "string" ? text.trim() : "";
        }
        return "";
      })
      .filter(Boolean);
  }
  if (typeof value === "string" && value.trim()) {
    return value
      .split(/[,|]/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

/** Page masthead title from Cosmic (`masthead_title` or `title_words`), else the given default. */
export function parsePageTitle(
  metadata: Record<string, unknown> | null | undefined,
  fallback: string
): string {
  const meta = metadata || {};
  const raw = meta.masthead_title ?? meta.title_words ?? meta.titleWords;
  const title = parseStringList(typeof raw === "string" ? [raw] : raw).join(" ");
  return title || fallback;
}

export type HeroContent = {
  subtitle?: string;
  animatedWords?: string[];
};

export function parseHeroContent(
  metadata: Record<string, unknown> | null | undefined
): HeroContent {
  const meta = metadata || {};
  const subtitleRaw = meta.masthead_subtitle ?? meta.subtitle;
  const animatedWords = parseStringList(meta.animated_words ?? meta.animatedWords);
  return {
    subtitle:
      typeof subtitleRaw === "string" && subtitleRaw.trim()
        ? subtitleRaw.trim()
        : undefined,
    animatedWords: animatedWords.length > 0 ? animatedWords : undefined,
  };
}

/** Optional section theme fields from Cosmic section metadata */
export function parseSectionTheme(
  metadata: Record<string, unknown> | null | undefined,
  fallback: {
    backgroundColor?: string;
    textColor?: string;
    imagePosition?: "left" | "right";
  } = {}
): {
  backgroundColor?: string;
  textColor?: string;
  imagePosition: "left" | "right";
} {
  const meta = metadata || {};
  const bg =
    typeof meta.background_color === "string" && meta.background_color.trim()
      ? meta.background_color.trim()
      : fallback.backgroundColor;
  const text =
    typeof meta.text_color === "string" && meta.text_color.trim()
      ? meta.text_color.trim()
      : fallback.textColor;
  const posRaw = String(meta.image_position ?? fallback.imagePosition ?? "right")
    .toLowerCase()
    .trim();
  return {
    backgroundColor: bg,
    textColor: text,
    imagePosition: posRaw === "left" ? "left" : "right",
  };
}
