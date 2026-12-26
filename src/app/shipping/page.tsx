import type { Metadata } from "next";
import { PolicyPage, PolicySection } from "@/components/PolicyPage";
import { COMPANY } from "@/lib/company";

export const metadata: Metadata = {
  title: "Shipping",
  description: "Where Midnight ships, how long it takes and what delivery costs.",
};

export default function ShippingPage() {
  return (
    <PolicyPage title="Shipping" intro="Online ordering opens soon. This is how delivery will work." updated="December 2026">
      <PolicySection title="1. Where we ship">
        <p>We ship from Delhi to addresses all over India.</p>
      </PolicySection>
      <PolicySection title="2. How long it takes">
        <p>Orders leave within 24 hours and arrive in about 3 to 5 days.</p>
      </PolicySection>
      <PolicySection title="3. What it costs">
        <p>Delivery is free on orders above ₹500. Smaller orders have a delivery fee, which you see before you pay.</p>
      </PolicySection>
      <PolicySection title="4. Payment">
        <p>Orders are paid for online. We don’t offer cash on delivery.</p>
      </PolicySection>
      <PolicySection title="5. Questions">
        <p>
          Write to <a href={`mailto:${COMPANY.email}`} className="text-accent hover:underline">{COMPANY.email}</a> or call{" "}
          <a href={COMPANY.phoneHref} className="text-accent hover:underline">{COMPANY.phone}</a>.
        </p>
      </PolicySection>
    </PolicyPage>
  );
}
