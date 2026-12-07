"use client";

import { useState } from "react";
import Masthead from "@/app/components/masthead/masthead";
import "./contact.css";

export type ContactPageProps = {
  title: string;
  formTitle?: string;
  formSubtitle?: string;
  donateUrl?: string;
  donateTitle?: string;
  donateSubtitle?: string;
  donateButtonLabel?: string;
  contactEmail?: string;
};

export default function ContactPage({
  title,
  formTitle,
  formSubtitle,
  donateUrl,
  donateTitle,
  donateSubtitle,
  donateButtonLabel,
  contactEmail,
}: ContactPageProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setIsSent(false);
    setError(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });

      if (res.ok) {
        setIsSent(true);
        setName("");
        setEmail("");
        setMessage("");

        setTimeout(() => {
          setIsSent(false);
        }, 3000);
      } else {
        const data = await res.json().catch(() => null);
        setError(data?.error || "Failed to send message. Please try again.");
      }
    } catch (err) {
      if (process.env.NODE_ENV === "development") {
        console.error("Error sending message:", err);
      }
      setError("Failed to send message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const showDonate = !!donateUrl;

  return (
    <div>
      <Masthead title={title} />

      <div className="contact-content">
        <div className="contact-container">
          {showDonate && (
            <div className="donate-card">
              <div className="donate-header">
                {donateTitle && (
                  <h2 className="donate-title h2-display">{donateTitle}</h2>
                )}
                {donateSubtitle && (
                  <p className="donate-subtitle">{donateSubtitle}</p>
                )}
              </div>
              <a
                href={donateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="donate-button"
              >
                {donateButtonLabel || "Donate"}
              </a>
            </div>
          )}

          <div className="contact-card">
            <div className="contact-header">
              <h2 className="contact-title h2-display">{formTitle || "Contact Us"}</h2>
              <p className="contact-subtitle">
                {formSubtitle || "We'd love to hear from you!"}
              </p>
              {contactEmail && (
                <p className="contact-subtitle">
                  Or email{" "}
                  <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
                </p>
              )}
            </div>

            <form onSubmit={handleSubmit} className="contact-form">
              <div className="form-group">
                <label htmlFor="name" className="form-label">
                  Name
                </label>
                <input
                  id="name"
                  type="text"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="message" className="form-label">
                  Message
                </label>
                <textarea
                  id="message"
                  placeholder="Tell us what's on your mind..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  rows={6}
                  className="form-textarea"
                />
              </div>

              {error && (
                <p className="form-error" role="alert">
                  {error}
                  {contactEmail && (
                    <>
                      {" "}
                      You can also email{" "}
                      <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
                    </>
                  )}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting || isSent}
                className={`submit-button ${isSubmitting ? "submitting" : ""} ${isSent ? "sent" : ""}`}
              >
                {isSubmitting ? (
                  <span className="button-content">
                    <svg
                      className="spinner"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="spinner-circle"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="spinner-path"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Sending...
                  </span>
                ) : isSent ? (
                  "Message Sent!"
                ) : (
                  "Send Message"
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
