'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ChevronLeft, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { loadStripe } from '@stripe/stripe-js';
import { useUser } from '@/firebase';
import { useSubscription } from '@/hooks/use-subscription';

// It's best to load Stripe outside of a component's render to avoid
// recreating the Stripe object on every render.
// This is your publishable API key.
const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || ''
);

const tiers = [
  {
    name: 'Monthly',
    price: '$9.99',
    priceSuffix: '/ month',
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_MONTHLY || '',
    features: [
      'Unlimited Quests',
      'AI Quest Suggestions',
      'Advanced Statistics',
      'Priority Support',
    ],
    cta: 'Go Pro',
  },
  {
    name: 'Yearly',
    price: '$99.99',
    priceSuffix: '/ year',
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_YEARLY || '',
    features: [
      'All Monthly features',
      'Save 20% with yearly plan',
      'Exclusive access to new features',
      'Year-end progress report',
    ],
    cta: 'Go Pro Yearly',
    isPopular: true,
  },
];

export default function ProPage() {
  const [selectedTier, setSelectedTier] = useState('Yearly');
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useUser();
  const { isPro, isLoading: isSubscriptionLoading } = useSubscription();

  const handleSubscription = async (priceId: string) => {
    if (!user || !user.email) {
      // You might want to prompt the user to log in or add an email
      console.error("User not logged in or has no email.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId: priceId,
          email: user.email,
          uid: user.uid,
        }),
      });

      const { url, error } = await response.json();

      if (error) {
        throw new Error(error);
      }

      if (url) {
        window.location.href = url;
      }
    } catch (error) {
      console.error('Subscription error:', error);
      // Here you would show a toast to the user
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="max-w-4xl mx-auto p-4">
      <div className="flex justify-between items-center mb-8">
        <Link href="/">
          <Button variant="ghost" className="text-white hover:bg-white/10">
            <ChevronLeft className="w-5 h-5 mr-2" /> Back to Quests
          </Button>
        </Link>
        <h1 className="text-3xl font-bold text-pink-200">Dasterdly Pro</h1>
        <div />
      </div>

      <div className="text-center mb-12">
        <p className="text-lg text-white/80 max-w-2xl mx-auto">
          Unlock your full potential with Dasterdly Pro. Get access to exclusive features, unlimited quests, and advanced AI capabilities.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {tiers.map((tier) => (
          <div
            key={tier.name}
            className={cn(
              'glass p-8 rounded-2xl border-2 transition-all',
              selectedTier === tier.name
                ? 'border-pink-400 shadow-2xl shadow-pink-500/20'
                : 'border-transparent'
            )}
            onClick={() => setSelectedTier(tier.name)}
          >
            {tier.isPopular && (
              <div className="text-center mb-4">
                <span className="inline-block bg-pink-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
                  Most Popular
                </span>
              </div>
            )}
            <h2 className="text-3xl font-bold text-white text-center mb-2">{tier.name}</h2>
            <p className="text-center text-white/70 mb-6">
              <span className="text-5xl font-bold text-white">{tier.price}</span>
              <span>{tier.priceSuffix}</span>
            </p>

            <ul className="space-y-4 mb-8">
              {tier.features.map((feature) => (
                <li key={feature} className="flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-green-400 mr-3 mt-1 shrink-0" />
                  <span className="text-white/90">{feature}</span>
                </li>
              ))}
            </ul>

            <Button
              onClick={() => handleSubscription(tier.priceId)}
              disabled={isLoading || !user || isPro || isSubscriptionLoading}
              className={cn(
                "w-full text-lg py-6 rounded-xl transition-all",
                selectedTier === tier.name
                  ? 'bg-pink-500 hover:bg-pink-600'
                  : 'bg-white/20 hover:bg-white/30',
                isPro && 'bg-gray-500 hover:bg-gray-500 cursor-not-allowed'
              )}
            >
              {isSubscriptionLoading ? 'Loading...' : isPro ? 'You are already a Pro!' : isLoading ? 'Processing...' : tier.cta}
            </Button>
          </div>
        ))}
      </div>
    </main>
  );
}
