import Link from "next/link";
import type { ResolvedImage } from "@/app/lib/cosmic-images";

export type EventFeatureProps = {
  id: string;
  title: string;
  bodyHtml: string;
  images: ResolvedImage[];
  accent: "maroon" | "orange" | "green";
};

function sized(src: string, width: number) {
  if (!src.includes("imgix")) return src;
  const joiner = src.includes("?") ? "&" : "?";
  return `${src}${joiner}auto=format,compress&fit=crop&w=${width}`;
}

export default function EventFeature({
  id,
  title,
  bodyHtml,
  images,
  accent,
}: EventFeatureProps) {
  const [primary, secondary] = images;
  const headingId = `${id}-title`;

  return (
    <article
      id={id}
      className={`event-feature event-feature--${accent}`}
      aria-labelledby={headingId}
    >
      {primary && (
        <div
          className={
            "event-feature__media" +
            (secondary ? " event-feature__media--pair" : "")
          }
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={sized(primary.src, 1200)}
            alt={primary.alt}
            className="event-feature__photo"
            loading="lazy"
          />
          {secondary && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={sized(secondary.src, 640)}
              alt={secondary.alt}
              className="event-feature__photo event-feature__photo--inset"
              loading="lazy"
            />
          )}
        </div>
      )}

      <div className="event-feature__body">
        <span className="event-feature__accent" aria-hidden />
        <h2 id={headingId} className="event-feature__title h2-display">
          {title}
        </h2>
        <div
          className="event-feature__text prose"
          dangerouslySetInnerHTML={{ __html: bodyHtml }}
        />
        <Link href="/pages/calendar" className="event-feature__link">
          Check the calendar for dates
        </Link>
      </div>
    </article>
  );
}
