"use client";

import { useState } from "react";
import Masthead from "@/app/components/masthead/masthead";
import "./contact.css";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setIsSent(false);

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
        
        // Reset the success state after 3 seconds
        setTimeout(() => {
          setIsSent(false);
        }, 3000);
      }
    } catch (err) {
      if (process.env.NODE_ENV === "development") {
        console.error("Error sending message:", err);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="contact-page">
      <Masthead
        showLargeTitle={true}
        showAtSymbol={false}
        topRowPillColorClass="bryte-pill-green"
        titleWords={["Join Us"]}
        decorativePills={[
          {
            colorClass: "bryte-pill-maroon",
            size: "long",
            row: 0,
            position: "left",
          },
          {
            colorClass: "bryte-pill-orange",
            size: "short",
            row: 0,
            position: "right",
          },
        ]}
      />
      
      <div className="contact-content">
        <div className="contact-container">
          <div className="donate-card">
            <div className="donate-header">
              <h2 className="donate-title">Support BRYTE</h2>
              <p className="donate-subtitle">Help us continue our mission by making a gift.</p>
            </div>
            <a
              href="https://go.brown.edu/BRYTE_Gifts"
              target="_blank"
              rel="noopener noreferrer"
              className="donate-button"
            >
              Donate to BRYTE
            </a>
          </div>

          <div className="contact-card">
            <div className="contact-header">
              <h1 className="contact-title">Contact Us</h1>
              <p className="contact-subtitle">We'd love to hear from you!</p>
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

              <button
                type="submit"
                disabled={isSubmitting || isSent}
                className={`submit-button ${isSubmitting ? 'submitting' : ''} ${isSent ? 'sent' : ''}`}
              >
                {isSubmitting ? (
                  <span className="button-content">
                    <svg className="spinner" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="spinner-circle" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="spinner-path" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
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
