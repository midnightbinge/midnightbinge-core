import type { Metadata } from "next";
import { PolicyPage, PolicySection } from "@/components/PolicyPage";
import { COMPANY } from "@/lib/company";

export const metadata: Metadata = {
  title: "Returns and Refunds",
  description: "When Midnight refunds or replaces a pack, and how to ask.",
};

export default function ReturnsPage() {
  return (
    <PolicyPage title="Returns and Refunds" intro="If a pack reaches you with a manufacturing defect, we’ll refund it or send a replacement." updated="December 2026">
      <PolicySection title="1. What we cover">
        <p>We refund or replace packs with a manufacturing defect. We can’t take returns for other reasons.</p>
      </PolicySection>
      <PolicySection title="2. How to ask">
        <p>
          Send your order details and a video that shows the defect to{" "}
          <a href={`mailto:${COMPANY.email}`} className="text-accent hover:underline">{COMPANY.email}</a>. You can also call{" "}
          <a href={COMPANY.phoneHref} className="text-accent hover:underline">{COMPANY.phone}</a>.
        </p>
      </PolicySection>
      <PolicySection title="3. Who you’re dealing with">
        <p>{COMPANY.name}, {COMPANY.address}.</p>
      </PolicySection>
    </PolicyPage>
  );
}
