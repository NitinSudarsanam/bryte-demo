import Link from "next/link";
import "./empty-state.css";

export type EmptyStateProps = {
  title?: string;
  message?: string;
  ctaHref?: string;
  ctaLabel?: string;
};

export default function EmptyState({
  title = "Content updating",
  message = "This page is being refreshed. Please check back soon, or reach out if you need something now.",
  ctaHref = "/pages/contact",
  ctaLabel = "Contact us",
}: EmptyStateProps) {
  return (
    <div className="empty-state" role="status">
      <h2 className="empty-state__title">{title}</h2>
      {message && <p className="empty-state__message">{message}</p>}
      {ctaHref && ctaLabel && (
        <Link href={ctaHref} className="empty-state__cta">
          {ctaLabel}
        </Link>
      )}
    </div>
  );
}
