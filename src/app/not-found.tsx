import Link from "next/link";

export default function NotFound() {
  return (
    <div
      style={{
        minHeight: "50vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "1.5rem",
        textAlign: "center",
        padding: "2rem",
        fontFamily: "var(--font-league-spartan), sans-serif",
        color: "#22300d",
      }}
    >
      <h1 style={{ fontSize: "clamp(2rem, 8vw, 3.5rem)", margin: 0 }}>
        Page not found
      </h1>
      <p style={{ fontSize: "1.125rem", maxWidth: "28rem", margin: 0 }}>
        We couldn&apos;t find that page. It may have moved, or the link might be
        outdated.
      </p>
      <Link
        href="/"
        style={{
          backgroundColor: "#964238",
          color: "#fefae1",
          padding: "0.75rem 1.5rem",
          borderRadius: "999px",
          textDecoration: "none",
          fontWeight: 600,
        }}
      >
        Back to Home
      </Link>
    </div>
  );
}
