'use client';

import { useState } from 'react';

export default function ContactPage() {
  const [enquiryType, setEnquiryType] = useState('Founder Application');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim() || !subject.trim()) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/founders/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enquiryType,
          name,
          email,
          phone,
          company: subject,
          message,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setErrorMsg(data.error || 'Failed to submit. Please try again.');
        return;
      }
      setSubmitted(true);
    } catch {
      setErrorMsg('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F5F4F0] text-[#0D0D0D] min-h-[70vh]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 sm:py-16 space-y-12">
        <div className="border-b border-[#0D0D0D]/15 pb-8">
          <p className="text-xs uppercase tracking-[0.2em] text-[#B08D57]">
            Contact
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display-serif)] text-3xl sm:text-5xl tracking-tight">
            Applications &amp; Editorial Enquiries
          </h1>
          <p className="mt-3 font-[family-name:var(--font-serif)] text-base sm:text-lg text-[#6E6E6E]">
            Apply to be featured in THE FOUNDERS archive, submit editorial
            corrections, or connect with Hold Up for partnerships.
          </p>
        </div>

        {/* Contact / Recommendation Form */}
        {submitted ? (
          <div className="border border-[#B08D57]/40 bg-[#B08D57]/10 p-8 space-y-3">
            <p className="text-xs uppercase tracking-[0.2em] text-[#B08D57]">
              Received
            </p>
            <h2 className="font-[family-name:var(--font-display-serif)] text-2xl">
              Thank you, {name}.
            </h2>
            <p className="text-sm text-[#0D0D0D]/80">
              Your {enquiryType.toLowerCase()} has been noted for our editorial
              team.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setName('');
                setEmail('');
                setPhone('');
                setSubject('');
                setMessage('');
              }}
              className="mt-2 inline-block border border-[#0D0D0D] px-5 py-2 text-xs uppercase tracking-[0.16em] hover:bg-[#0D0D0D] hover:text-[#F5F4F0] transition-colors"
            >
              Send Another Note
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="enquiryType"
                className="block text-xs uppercase tracking-[0.16em] text-[#6E6E6E] mb-2"
              >
                Enquiry Type
              </label>
              <select
                id="enquiryType"
                value={enquiryType}
                onChange={(e) => setEnquiryType(e.target.value)}
                className="w-full bg-transparent border border-[#0D0D0D]/25 px-4 py-3 text-sm focus:outline-none focus:border-[#B08D57]"
              >
                <option value="Founder Application">
                  Founder Application
                </option>
                <option value="Partnerships">Partnerships</option>
              </select>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="name"
                  className="block text-xs uppercase tracking-[0.16em] text-[#6E6E6E] mb-2"
                >
                  Your Name *
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-transparent border border-[#0D0D0D]/25 px-4 py-3 text-sm focus:outline-none focus:border-[#B08D57]"
                />
              </div>
              <div>
                <label
                  htmlFor="email"
                  className="block text-xs uppercase tracking-[0.16em] text-[#6E6E6E] mb-2"
                >
                  Email Address *
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent border border-[#0D0D0D]/25 px-4 py-3 text-sm focus:outline-none focus:border-[#B08D57]"
                />
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="phone"
                  className="block text-xs uppercase tracking-[0.16em] text-[#6E6E6E] mb-2"
                >
                  Mobile Number *
                </label>
                <input
                  id="phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-transparent border border-[#0D0D0D]/25 px-4 py-3 text-sm focus:outline-none focus:border-[#B08D57]"
                />
              </div>
              <div>
                <label
                  htmlFor="subject"
                  className="block text-xs uppercase tracking-[0.16em] text-[#6E6E6E] mb-2"
                >
                  Company / Venture Name *
                </label>
                <input
                  id="subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-transparent border border-[#0D0D0D]/25 px-4 py-3 text-sm focus:outline-none focus:border-[#B08D57]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="message"
                className="block text-xs uppercase tracking-[0.16em] text-[#6E6E6E] mb-2"
              >
                Message / Context
              </label>
              <textarea
                id="message"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-transparent border border-[#0D0D0D]/25 px-4 py-3 text-sm focus:outline-none focus:border-[#B08D57]"
              />
            </div>

            <button
              type="submit"
              className="bg-[#0D0D0D] text-[#F5F4F0] px-7 py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-[#B08D57] hover:text-[#0D0D0D] transition-colors"
            >
              Submit Enquiry
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
