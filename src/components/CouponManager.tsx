import { deleteCoupon, saveCoupon } from "../app/portal/actions";
import { DAY_OPTIONS, DISCOUNT_KINDS, runsUntil, whenValid, worth, type Coupon } from "../lib/coupons";

const input = "min-h-11 w-full rounded-[10px] border-2 border-line px-3";
const label = "flex flex-col gap-1 text-sm font-semibold";

function CouponFields({ c, restaurantId, slug }: { c?: Coupon; restaurantId: string; slug: string }) {
  return (
    <form action={saveCoupon} className="flex flex-col gap-4 p-4">
      <input type="hidden" name="restaurant_id" value={restaurantId} />
      <input type="hidden" name="slug" value={slug} />
      {c ? <input type="hidden" name="coupon_id" value={c.id} /> : null}

      <label className={label}>
        What the coupon gives
        <input name="title" required maxLength={80} defaultValue={c?.title ?? ""} placeholder="20% off any entree" className={input} />
      </label>

      <label className={label}>
        Details <span className="font-normal text-muted">Optional. What it covers.</span>
        <textarea name="details" maxLength={400} rows={2} defaultValue={c?.details ?? ""} className="rounded-[10px] border-2 border-line p-3" />
      </label>

      <div className="grid sm:grid-cols-2 gap-3">
        <label className={label}>
          Type of deal
          <select name="discount_kind" defaultValue={c?.discountKind ?? "other"} className={input}>
            {Object.entries(DISCOUNT_KINDS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <label className={label}>
          Amount <span className="font-normal text-muted">Percent or dollars. Leave blank for the rest.</span>
          <input name="discount_value" type="number" min="0" step="0.01" defaultValue={c?.discountValue ?? ""} className={input} />
        </label>
      </div>

      <label className={label}>
        Code <span className="font-normal text-muted">Optional. What the diner says or shows.</span>
        <input name="code" maxLength={24} defaultValue={c?.code ?? ""} placeholder="DINE20" className={input} />
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-semibold">Runs on the site</legend>
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-sm text-muted">Start date
            <input name="starts_on" type="date" defaultValue={c?.startsOn ?? ""} className={input} /></label>
          <label className="flex flex-col gap-1 text-sm text-muted">End date
            <input name="ends_on" type="date" defaultValue={c?.endsOn ?? ""} className={input} /></label>
        </div>
        <p className="text-sm text-muted">Leave both blank to run until you pause it.</p>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-semibold">When it can be used</legend>
        <div className="flex flex-wrap gap-2">
          {DAY_OPTIONS.map((d) => (
            <label key={d.value} className="flex items-center gap-1.5 min-h-11 px-3 rounded-full border-2 border-line text-sm">
              <input type="checkbox" name="valid_days" value={d.value} defaultChecked={c?.validDays?.includes(d.value) ?? false} />
              {d.label}
            </label>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-sm text-muted">From
            <input name="valid_from_time" type="time" defaultValue={c?.validFromTime?.slice(0, 5) ?? ""} className={input} /></label>
          <label className="flex flex-col gap-1 text-sm text-muted">Until
            <input name="valid_to_time" type="time" defaultValue={c?.validToTime?.slice(0, 5) ?? ""} className={input} /></label>
        </div>
        <p className="text-sm text-muted">No days ticked and no times means any day, any time.</p>
      </fieldset>

      <div className="grid sm:grid-cols-2 gap-3">
        <label className={label}>
          Total redemptions <span className="font-normal text-muted">Optional cap.</span>
          <input name="redemption_limit" type="number" min="1" defaultValue={c?.redemptionLimit ?? ""} className={input} />
        </label>
        <label className={label}>
          Per customer <span className="font-normal text-muted">Optional cap.</span>
          <input name="per_person_limit" type="number" min="1" defaultValue={c?.perPersonLimit ?? ""} className={input} />
        </label>
      </div>

      <label className={label}>
        Terms <span className="font-normal text-muted">The fine print. Shown with the coupon.</span>
        <textarea name="terms" maxLength={600} rows={3} defaultValue={c?.terms ?? ""} placeholder="One per table. Dine in only. Not valid with other offers or on holidays." className="rounded-[10px] border-2 border-line p-3" />
      </label>

      <label className={label}>
        Status
        <select name="status" defaultValue={c?.status ?? "draft"} className={input}>
          <option value="draft">Draft, only you can see it</option>
          <option value="live">Live on your listing</option>
          <option value="paused">Paused</option>
        </select>
      </label>

      <button className="min-h-13 px-6 rounded-xl bg-brand text-white font-bold self-start hover:bg-brand-dark">
        {c ? "Save changes" : "Add coupon"}
      </button>
    </form>
  );
}

export default function CouponManager({ restaurantId, slug, coupons }: { restaurantId: string; slug: string; coupons: Coupon[] }) {
  return (
    <section id="coupons" className="flex flex-col gap-3">
      <h2 className="font-display font-extrabold text-xl">Your coupons</h2>
      <p className="text-muted">
        Build your own offers. A live coupon shows on your listing with its code and terms, and is marked up so
        search engines and AI assistants can read the dates and the discount.
      </p>

      {coupons.length ? (
        <ul className="flex flex-col gap-2">
          {coupons.map((c) => {
            const when = whenValid(c);
            const runs = runsUntil(c);
            const value = worth(c);
            return (
              <li key={c.id} className="rounded-xl border-2 border-line">
                <details>
                  <summary className="min-h-13 px-4 py-3 flex flex-wrap items-center gap-2 cursor-pointer">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase ${
                      c.status === "live" ? "bg-go text-white" : c.status === "paused" ? "bg-line text-ink" : "bg-sand text-muted"}`}>
                      {c.status}
                    </span>
                    <span className="font-semibold">{c.title}</span>
                    {value ? <span className="text-sm text-muted">{value}</span> : null}
                    {when ? <span className="text-sm text-muted">· {when}</span> : null}
                    {runs ? <span className="text-sm text-muted">· {runs}</span> : null}
                  </summary>
                  <CouponFields c={c} restaurantId={restaurantId} slug={slug} />
                  <form action={deleteCoupon} className="px-4 pb-4">
                    <input type="hidden" name="coupon_id" value={c.id} />
                    <input type="hidden" name="slug" value={slug} />
                    <button className="min-h-11 px-4 rounded-[10px] border-2 border-line font-medium text-brand">Delete this coupon</button>
                  </form>
                </details>
              </li>
            );
          })}
        </ul>
      ) : null}

      {coupons.length < 10 ? (
        <details className="rounded-xl border-2 border-dashed border-line">
          <summary className="min-h-13 px-4 py-3 font-semibold cursor-pointer">Add a coupon</summary>
          <CouponFields restaurantId={restaurantId} slug={slug} />
        </details>
      ) : (
        <p className="text-muted text-sm">That is the limit of ten coupons. Delete one to add another.</p>
      )}
    </section>
  );
}
