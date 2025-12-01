import Stripe from "stripe";
import { NextResponse } from "next/server";

// This is your test secret API key.
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
    apiVersion: "2023-10-16",
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { priceId, email } = body;

    if (!priceId || !email) {
        return NextResponse.json({ error: "Missing priceId or email" }, { status: 400 });
    }

    // In a real application, you'd want to associate the Stripe customer
    // with a user ID from your authentication system.
    // For now, we'll proceed without it.
    // const { userId } = auth();
    // if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      customer_email: email,
      line_items: [{ price: priceId, quantity: 1 }],
      subscription_data: {
        trial_period_days: Number(process.env.STRIPE_TRIAL_DAYS),
        // metadata: { userId }, // Add this back when you have auth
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
