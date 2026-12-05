'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Mail, Sparkles, ShieldCheck, ArrowRight, CheckCircle2 } from 'lucide-react';

type PlanId = 'daily-brief' | 'pro-desk' | 'enterprise';

const PLANS: {
  id: PlanId;
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  badge?: string;
}[] = [
  {
    id: 'daily-brief',
    name: 'Daily Brief',
    price: 'Free',
    period: 'forever',
    description: 'Essential morning market headlines and global business summaries.',
    features: [
      'Morning & evening market briefings',
      'Curated global economy highlights',
      'Weekly editorial digest',
    ],
  },
  {
    id: 'pro-desk',
    name: 'Business Desk Pro',
    price: '$12',
    period: '/ month',
    badge: 'Most Popular',
    description: 'Full access to deep-dive analysis, live market reports, and executive briefs.',
    features: [
      'Unlimited access to all articles & reports',
      'Real-time market & sector alerts',
      'Exclusive interviews & policy analysis',
      'Ad-free reading experience',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise Team',
    price: '$49',
    period: '/ month',
    description: 'Multi-seat intelligence for corporate teams, analysts, and leadership.',
    features: [
      'Up to 10 team member seats',
      'Custom industry & regional briefings',
      'Priority research & data exports',
    ],
  },
];

const TOPICS = [
  'Markets',
  'Global Economy',
  'Tech & AI',
  'Startups',
  'Sustainability',
  'Policy & Regulation',
];

export default function SubscribePage() {
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('pro-desk');
  const [selectedTopics, setSelectedTopics] = useState<string[]>(['Markets', 'Global Economy']);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [subscribed, setSubscribed] = useState(false);

  const toggleTopic = (topic: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          plan: selectedPlan,
          topics: selectedTopics,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Something went wrong. Please try again.');
        return;
      }

      setSubscribed(true);
    } catch {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  if (subscribed) {
    const planObj = PLANS.find((p) => p.id === selectedPlan);
    return (
      <div className="max-w-xl mx-auto py-12 px-4 text-center">
        <div className="bg-white border border-neutral-200 rounded-3xl p-8 sm:p-10 shadow-sm space-y-5">
          <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 size={30} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900">
            Welcome to Business Desk Global
          </h1>
          <p className="text-sm text-neutral-600 leading-relaxed">
            Thank you, <span className="font-semibold text-neutral-900">{name}</span>. Your{' '}
            <span className="font-semibold text-[#800974]">{planObj?.name}</span> subscription is
            now active for <span className="font-semibold text-neutral-900">{email}</span>.
          </p>
          {selectedTopics.length > 0 && (
            <div className="flex flex-wrap justify-center gap-1.5 pt-1">
              {selectedTopics.map((topic) => (
                <span
                  key={topic}
                  className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#800974]/10 text-[#800974]"
                >
                  {topic}
                </span>
              ))}
            </div>
          )}
          <div className="pt-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#800974] hover:bg-[#5a0063] text-white text-sm font-bold transition-colors"
            >
              <span>Back to Top Stories</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-10 py-4">
      {/* Header */}
      <div className="text-left max-w-2xl space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
          Stay Ahead of Global Markets
        </h1>
        <p className="text-sm sm:text-base text-neutral-600">
          Choose your plan and customize your briefing topics. Cancel or switch anytime.
        </p>
      </div>

      {/* Plans */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {PLANS.map((plan) => {
          const isSelected = selectedPlan === plan.id;
          return (
            <button
              key={plan.id}
              type="button"
              onClick={() => setSelectedPlan(plan.id)}
              className={`relative text-left rounded-2xl p-6 border transition-all flex flex-col justify-between ${
                isSelected
                  ? 'border-[#800974] ring-2 ring-[#800974]/20 bg-[#800974]/[0.02] shadow-md'
                  : 'border-neutral-200 bg-white hover:border-neutral-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-extrabold text-neutral-900">{plan.name}</h2>
                  {plan.badge && (
                    <span className="shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#800974] text-white uppercase tracking-wider">
                      {plan.badge}
                    </span>
                  )}
                </div>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-3xl font-black text-neutral-900">{plan.price}</span>
                  <span className="text-xs text-neutral-500 font-medium">{plan.period}</span>
                </div>
                <p className="text-xs text-neutral-600 mt-2 leading-relaxed">{plan.description}</p>
                <ul className="mt-4 space-y-2">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-xs text-neutral-700">
                      <Check size={14} className="text-[#800974] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </button>
          );
        })}
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="max-w-2xl bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 shadow-2xs space-y-6"
      >
        <div>
          <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-2.5">
            Customize Your Briefing Topics
          </label>
          <div className="flex flex-wrap gap-2">
            {TOPICS.map((topic) => {
              const active = selectedTopics.includes(topic);
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => toggleTopic(topic)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#800974] text-white'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {topic}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="sub-name" className="block text-xs font-bold text-neutral-700 mb-1.5">
              Full Name
            </label>
            <input
              id="sub-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jane Doe"
              className="w-full px-3.5 py-2.5 text-sm bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:border-[#800974] focus:bg-white"
            />
          </div>
          <div>
            <label htmlFor="sub-email" className="block text-xs font-bold text-neutral-700 mb-1.5">
              Work or Personal Email
            </label>
            <input
              id="sub-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jane@company.com"
              className="w-full px-3.5 py-2.5 text-sm bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:border-[#800974] focus:bg-white"
            />
          </div>
        </div>

        {error && (
          <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <p className="flex items-center gap-1.5 text-xs text-neutral-500">
            <ShieldCheck size={15} className="text-emerald-600 shrink-0" />
            <span>No spam. Unsubscribe with one click anytime.</span>
          </p>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#800974] hover:bg-[#5a0063] disabled:opacity-60 text-white text-sm font-bold transition-colors cursor-pointer"
          >
            <Mail size={16} />
            <span>{loading ? 'Subscribing...' : 'Complete Subscription'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
