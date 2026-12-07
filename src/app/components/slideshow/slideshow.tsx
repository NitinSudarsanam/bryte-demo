"use client";

import * as React from "react";
import Image from "next/image";
import classNames from "classnames";
import { ArrowLeftIcon, ArrowRightIcon } from "@radix-ui/react-icons";
import "./slideshow.css";

export interface Slide {
  id: string;
  image: string;
  caption?: string;
}

export interface SlideshowComponentProps {
  slides: Slide[];
  className?: string;
}

const SlideshowComponent: React.FC<SlideshowComponentProps> = ({
  slides,
  className,
}) => {
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [isTransitioning, setIsTransitioning] = React.useState(false);

  const slideCount = slides.length;
  const showArrows = slideCount > 1;
  const showSideSlides = slideCount > 2;

  const nextSlide = React.useCallback(() => {
    if (isTransitioning || slideCount <= 1) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % slideCount);
      setIsTransitioning(false);
    }, 300);
  }, [slideCount, isTransitioning]);

  const prevSlide = React.useCallback(() => {
    if (isTransitioning || slideCount <= 1) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + slideCount) % slideCount);
      setIsTransitioning(false);
    }, 300);
  }, [slideCount, isTransitioning]);

  if (slideCount === 0) return null;

  const current = slides[currentIndex];
  const prev =
    showSideSlides
      ? slides[(currentIndex - 1 + slideCount) % slideCount]
      : null;
  const next =
    showSideSlides
      ? slides[(currentIndex + 1) % slideCount]
      : null;

  return (
    <div className={classNames("slideshow-wrapper", className)}>
      <div className="slideshow-frame">
        {showArrows && (
          <button type="button"
            onClick={prevSlide}
            className="slideshow-arrow left"
            aria-label="Previous slide"
          >
            <ArrowLeftIcon width={22} height={22} />
          </button>
        )}

        <div className="slideshow-track">
          {prev && (
            <Image
              src={prev.image}
              alt={prev.caption || ""}
              width={400}
              height={400}
              className={classNames("slide side-slide", {
                transitioning: isTransitioning,
              })}
              unoptimized
            />
          )}
          <Image
            src={current.image}
            alt={current.caption || ""}
            width={600}
            height={400}
            className={classNames("slide main-slide", {
              transitioning: isTransitioning,
            })}
            unoptimized
            priority
          />
          {next && (
            <Image
              src={next.image}
              alt={next.caption || ""}
              width={400}
              height={400}
              className={classNames("slide side-slide", {
                transitioning: isTransitioning,
              })}
              unoptimized
            />
          )}
        </div>

        {showArrows && (
          <button type="button"
            onClick={nextSlide}
            className="slideshow-arrow right"
            aria-label="Next slide"
          >
            <ArrowRightIcon width={22} height={22} />
          </button>
        )}
      </div>

      {current.caption && (
        <div className="slideshow-caption">{current.caption}</div>
      )}
    </div>
  );
};

export default SlideshowComponent;
