import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

/**
 * BILLING
 * -------
 * This route is intentionally stubbed. To go live:
 *   1. `npm install stripe`
 *   2. Create Products/Prices in the Stripe Dashboard for each tier
 *      ($29 / $49 / $79) and set their price IDs in .env.
 *   3. Replace the body below with a real
 *      `stripe.checkout.sessions.create(...)` call and redirect the
 *      user to `session.url`.
 *   4. Add a `/api/billing/webhook` route that listens for
 *      `checkout.session.completed` / `customer.subscription.updated`
 *      and updates the `users.plan` column accordingly.
 */
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { plan } = await req.json();

  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json(
      {
        error:
          "Stripe isn't configured yet. Add STRIPE_SECRET_KEY and price IDs to .env, then wire this route to stripe.checkout.sessions.create(). See the comment at the top of this file.",
        stubbed: true,
        requestedPlan: plan,
      },
      { status: 501 }
    );
  }

  // Real Stripe integration would go here.
  return NextResponse.json({ error: "Not implemented." }, { status: 501 });
}
