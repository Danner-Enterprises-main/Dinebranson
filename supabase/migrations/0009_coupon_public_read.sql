-- A single SELECT policy that ORed coupon_running with is_owner forced the anon
-- role through is_owner, which anon has no EXECUTE grant on, so the public
-- coupon read failed outright. Split it so anon only evaluates the running check.
drop policy if exists "public read running coupons" on public.business_coupons;
drop policy if exists "owners read own coupons" on public.business_coupons;

create policy "public read running coupons" on public.business_coupons for select
  using (public.coupon_running(business_coupons));

create policy "owners read own coupons" on public.business_coupons for select to authenticated
  using (public.is_owner(restaurant_id));

grant execute on function public.coupon_running(public.business_coupons) to anon, authenticated;
