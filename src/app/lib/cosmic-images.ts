export interface CosmicImage {
  id: string;
  slug?: string;
  title?: string;
  metadata?: {
    image?: {
      imgix_url?: string;
      url?: string;
    };
  };
}

export interface ResolvedImage {
  src: string;
  alt: string;
}

export interface SlideshowSlide {
  id: string;
  image: string;
  caption?: string;
}

/**
 * `auto=format` makes imgix convert uploads browsers can't display
 * (e.g. iPhone HEIC) to WebP/JPEG.
 */
export function optimizeImgix(src: string, width = 1600): string {
  if (!src.includes("imgix")) return src;
  const url = new URL(src);
  url.searchParams.set("auto", "format,compress");
  if (!url.searchParams.has("w")) url.searchParams.set("w", String(width));
  return url.toString();
}

/** Resolve a Cosmic image object's URL. */
export function getImageUrl(img: CosmicImage | undefined | null): string {
  const imgixUrl = img?.metadata?.image?.imgix_url;
  if (imgixUrl) return optimizeImgix(imgixUrl);
  return img?.metadata?.image?.url || "";
}

/**
 * Extract all images from a section's images field, resolving
 * ID references against a page-level images array when needed.
 */
export function getSectionImages(
  section: {
    metadata?: {
      header?: string;
      images?: string[] | CosmicImage[];
    };
  } | null | undefined,
  pageImages: CosmicImage[] = []
): ResolvedImage[] {
  if (!section?.metadata?.images) return [];
  const sectionImageIds = section.metadata.images;
  if (!Array.isArray(sectionImageIds) || sectionImageIds.length === 0) {
    return [];
  }

  const results: ResolvedImage[] = [];
  for (const imageRef of sectionImageIds) {
    let imageId: string | undefined;
    if (typeof imageRef === "string") {
      imageId = imageRef;
    } else if (typeof imageRef === "object" && imageRef?.id) {
      imageId = imageRef.id;
    }

    if (imageId && pageImages.length > 0) {
      const matchedImage = pageImages.find((img) => img.id === imageId);
      if (matchedImage?.metadata?.image) {
        results.push({
          src: getImageUrl(matchedImage),
          alt: matchedImage.title || section.metadata.header || "",
        });
        continue;
      }
    }

    if (typeof imageRef === "object" && imageRef?.metadata?.image) {
      results.push({
        src: getImageUrl(imageRef),
        alt: imageRef.title || section.metadata.header || "",
      });
    }
  }

  return results;
}

/**
 * Extract the first image from a section's images field.
 */
export function getSectionImage(
  section: {
    metadata?: {
      header?: string;
      images?: string[] | CosmicImage[];
    };
  } | null | undefined,
  pageImages: CosmicImage[] = []
): ResolvedImage | undefined {
  return getSectionImages(section, pageImages)[0];
}

/** Treat single-token titles like "scienceday1" as file names, not captions. */
function captionFromTitle(title?: string): string {
  const trimmed = (title || "").trim();
  return /\s/.test(trimmed) ? trimmed : "";
}

/** Map Cosmic image objects to slideshow slides. Descriptive titles become captions. */
export function mapImagesToSlides(
  images: CosmicImage[] = []
): SlideshowSlide[] {
  const slides: SlideshowSlide[] = [];
  images.forEach((img, index) => {
    const imageUrl = getImageUrl(img);
    if (imageUrl) {
      slides.push({
        id: img.id || `slide-${index}`,
        image: imageUrl,
        caption: captionFromTitle(img.title),
      });
    }
  });
  return slides;
}

/**
 * Resolve images from a section (or page) for a slideshow.
 * Prefers section.metadata.images when present; otherwise uses pageImages.
 */
export function resolveSlideshowImages(
  section: {
    metadata?: {
      images?: string[] | CosmicImage[];
    };
  } | null | undefined,
  pageImages: CosmicImage[] = []
): SlideshowSlide[] {
  const sectionImages = section?.metadata?.images;
  if (Array.isArray(sectionImages) && sectionImages.length > 0) {
    const resolved: CosmicImage[] = [];
    for (const ref of sectionImages) {
      if (typeof ref === "string") {
        const matched = pageImages.find((img) => img.id === ref);
        if (matched) resolved.push(matched);
      } else if (typeof ref === "object" && ref !== null) {
        if (ref.metadata?.image) {
          resolved.push(ref);
        } else if (ref.id) {
          const matched = pageImages.find((img) => img.id === ref.id);
          if (matched) resolved.push(matched);
        }
      }
    }
    if (resolved.length > 0) return mapImagesToSlides(resolved);
  }
  return mapImagesToSlides(pageImages);
}
