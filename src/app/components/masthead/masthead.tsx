import * as React from "react";
import "./masthead.css";

type MastheadProps = {
  title: string;
};

export default function Masthead({ title }: MastheadProps) {
  return (
    <header className="page-masthead">
      <h1 className="page-masthead__title">{title}</h1>
      <div className="page-masthead__band" aria-hidden>
        <span className="page-masthead__line page-masthead__line--maroon" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/masthead-star.svg" alt="" className="page-masthead__star" />
        <span className="page-masthead__line page-masthead__line--orange" />
      </div>
    </header>
  );
}
