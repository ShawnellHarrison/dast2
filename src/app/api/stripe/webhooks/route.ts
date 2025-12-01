import Stripe from "stripe";
import { NextResponse } from "next/server";
import { adminDb } from "@/firebase/admin";
import { doc, updateDoc } from "firebase/firestore";

export const config = { api: { bodyParser: false } };

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2023-10-16",
});

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature")!;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 });
  }

  // Handle the event
  switch (event.type) {
    case 'customer.subscription.created':
    case 'customer.subscription.updated': {
      const subscription = event.data.object as Stripe.Subscription;
      const uid = subscription.metadata.uid;

      if (!uid) {
        console.error('Webhook Error: No uid found in subscription metadata');
        break;
      }
      
      const userDocRef = doc(adminDb, "users", uid);
      
      try {
        await updateDoc(userDocRef, {
            isPro: subscription.status === "active" || subscription.status === "trialing",
            trialEnds: new Date(subscription.current_period_end * 1000),
        });
      } catch (error) {
          console.error(`Failed to update user ${uid}`, error);
      }

      break;
    }
    case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const uid = subscription.metadata.uid;

        if (!uid) {
            console.error('Webhook Error: No uid found in subscription metadata');
            break;
        }

        const userDocRef = doc(adminDb, "users", uid);

        try {
            await updateDoc(userDocRef, {
                isPro: false,
            });
        } catch (error) {
            console.error(`Failed to update user ${uid} to non-pro`, error);
        }
      break;
    }
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  return new NextResponse("OK", { status: 200 });
}
