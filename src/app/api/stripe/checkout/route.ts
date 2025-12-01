import Stripe from "stripe";
import { NextResponse } from "next/server";

// This is your test secret API key.
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
    apiVersion: "2023-10-16",
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { priceId, email, uid } = body;

    if (!priceId || !email || !uid) {
        return NextResponse.json({ error: "Missing priceId, email, or uid" }, { status: 400 });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      customer_email: email,
      line_items: [{ price: priceId, quantity: 1 }],
      subscription_data: {
        trial_period_days: Number(process.env.STRIPE_TRIAL_DAYS),
        metadata: { uid },
      },
      success_url: `${process.env.NEXT_PUBLIC_URL}/`, // Redirect to home on success for now
      cancel_url: `${process.env.NEXT_PUBLIC_URL}/pro`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error: any) {
    console.error("Stripe error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
