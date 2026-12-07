import "./how-it-works.css";

type Step = { title: string; text: string };

function toText(html: string) {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export function parseHowItWorks(bodyHtml: string): { lead: string; steps: Step[] } {
  const leadMatch = bodyHtml.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  const steps = [...bodyHtml.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]
    .map(([, inner]) => {
      const titleMatch = inner.match(/<strong[^>]*>([\s\S]*?)<\/strong>/i);
      return {
        title: titleMatch ? toText(titleMatch[1]) : "",
        text: toText(titleMatch ? inner.replace(titleMatch[0], "") : inner),
      };
    })
    .filter((step) => step.title || step.text);
  return { lead: leadMatch ? toText(leadMatch[1]) : "", steps };
}

type HowItWorksProps = {
  title: string;
  bodyHtml: string;
};

export default function HowItWorks({ title, bodyHtml }: HowItWorksProps) {
  const { lead, steps } = parseHowItWorks(bodyHtml);
  if (steps.length === 0) return null;

  return (
    <section className="how-it-works" aria-labelledby="how-it-works-title">
      <div className="how-it-works__intro">
        <h2 id="how-it-works-title" className="h2-display how-it-works__title">
          {title}
        </h2>
        {lead && <p className="how-it-works__lead">{lead}</p>}
      </div>

      <ol className="how-it-works__steps">
        {steps.map((step, index) => (
          <li key={step.title || index} className="how-it-works__step">
            <span className="how-it-works__number" aria-hidden>
              {index + 1}
            </span>
            <h3 className="how-it-works__step-title">{step.title}</h3>
            <p className="how-it-works__step-text">{step.text}</p>
          </li>
        ))}
      </ol>    </section>
  );
}
