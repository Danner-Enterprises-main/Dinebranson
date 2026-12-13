import type { Metadata } from "next";
import CouponForm from "../../components/CouponForm";

export const metadata: Metadata = {
  title: "Free Branson Coupons",
  description: "Get free Branson, Missouri coupons for dining, shows and attractions sent to your phone.",
  alternates: { canonical: "/coupons" },
};

export default function CouponsPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-5">
      <CouponForm />
      <p className="mt-6 text-center text-sm text-muted">
        Prefer to talk? Call a coupon expert at{" "}
        <a href="tel:8889958717" data-track="phone_click" data-track-item="coupons" className="text-brand font-semibold underline">(888) 995-8717</a>.
      </p>
    </div>
  );
}
