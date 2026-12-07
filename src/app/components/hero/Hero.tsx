"use client";
import * as React from "react";
import Link from "next/link";
import "./hero.css";

type HeroProps = {
  subtitle: string;
  animatedWords: string[];
  primaryCta: { href: string; label: string };
  secondaryCta: { href: string; label: string };
};

export default function Hero({
  subtitle,
  animatedWords,
  primaryCta,
  secondaryCta,
}: HeroProps) {
  const [index, setIndex] = React.useState(0);
  const [fading, setFading] = React.useState(false);

  React.useEffect(() => {
    if (animatedWords.length < 2) return;
    let timeoutId: number | undefined;
    const intervalId = window.setInterval(() => {
      setFading(true);
      timeoutId = window.setTimeout(() => {
        setIndex((prev) => (prev + 1) % animatedWords.length);
        setFading(false);
      }, 250);
    }, 2400);
    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(timeoutId);
    };
  }, [animatedWords]);

  return (
    <section className="hero">
      <div className="hero__stack">
        <p className="hero__display">@BRYTE</p>
        <h1 className="hero__subtitle">{subtitle}</h1>
        {animatedWords.length > 0 && (
          <p className="hero__display hero__whole">
            WHOLE
            <span className="hero__word-pill">
              <span
                className={"hero__word" + (fading ? " hero__word--fading" : "")}
                aria-live="polite"
              >
                {animatedWords[index]}
              </span>
            </span>
          </p>
        )}
        <div className="hero__actions">
          <Link href={primaryCta.href} className="hero__button">
            {primaryCta.label}
          </Link>
          <Link href={secondaryCta.href} className="hero__link">
            {secondaryCta.label}
          </Link>
        </div>
      </div>
    </section>
  );
}
