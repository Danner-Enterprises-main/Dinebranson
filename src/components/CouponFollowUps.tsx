"use client";
import { useEffect, useState } from "react";
import { saveLead } from "../app/coupons/actions";
import { track } from "../lib/track";
import { ADULTS, KIDS } from "../lib/trip";

export const YESNO = ["Yes", "No"];
const NIGHTS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10 or more"];
const LAST_VISIT = ["This year", "1-2 years ago", "3-5 years ago", "6-10 years ago", "More than 10 years ago", "Never, this is my first trip"];
const OCCASION = ["Anniversary", "Birthday", "Church trip", "Conference", "Girls' trip", "Graduation", "Reunion", "Sporting event", "Wedding", "Spring Break", "Memorial Day", "Fourth of July", "Labor Day", "Veterans Week", "Thanksgiving", "Christmas", "New Year's Eve", "Valentine's Day"];
const LODGE_BOOKED = ["Hotel", "Condo", "Cabin", "Campground", "Timeshare", "Vacation rental", "RV"];
const LODGE_WANT = ["Hotel", "Condo", "Cabin", "Campground"];
const HOW_BOOKED = ["By phone before arriving", "Online before arriving", "Ticket outlet", "At the box office"];
const ATTRACTIONS = ["Silver Dollar City", "Branson Landing", "Titanic", "Top of the Rock", "White Water", "WonderWorks", "Hollywood Wax Museum", "Ripley's Believe It or Not", "IMAX films", "Inspiration Tower", "Trail of Lights"];
const ACTIVITIES = ["Golf", "Mini golf", "Go-karts", "Boat rentals", "Mountain coasters", "Ziplining", "Museums", "Arcades", "Outlet malls", "Wineries", "Old time photo"];
const PLACES = ["Bluegreen at Falls Village", "Branson's Nantucket", "Branson Yacht Club", "The Cliffs at Long Creek", "Festiva Branson Resort", "French Quarter", "Grand Crowne", "Greensview Branson by Exploria", "Holiday Hills", "Lodges at Table Rock", "Lodges at Timber Ridge", "Marriott Willow Ridge", "Palace View", "Palace View Heights", "Paradise Point", "Rock Lane", "Stormy Pointe", "Still Waters Resort", "StoneBridge Village", "Suites at Fall Creek", "Surrey Carriage Place", "Westgate Branson Woods", "Westgate Branson Lakes", "Wilderness Club at Big Cedar", "WorldMark Branson", "Wyndham Branson Meadows", "Wyndham Mountain Vista", "Wyndham at the Falls", "Angel Inn", "Angler's Lodge", "Barrington", "Baymont", "Best Western", "Camden Hotel", "Chateau on the Lake", "Clarion", "Comfort Inn", "Grand Country Inn", "Grand Oaks", "Grand Plaza", "Hampton Inn", "Hilton", "Hilton Promenade", "Holiday Inn Express", "Hotel Grand Victorian", "Keeter Center", "La Quinta", "Lodge of the Ozarks", "Quality Inn", "Radisson", "Residence Inn", "Stone Castle"];


type Extras = Record<string, string | string[]>;

export function Chips({ legend, options, value, onPick, cols }: { legend: string; options: string[]; value: string | string[]; onPick: (v: string) => void; cols?: string }) {
  const isOn = (o: string) => (Array.isArray(value) ? value.includes(o) : value === o);
  return (
    <fieldset className="flex flex-col gap-2.5">
      <legend className="font-semibold text-[17px] mb-2.5">{legend}</legend>
      <div className={cols ?? "flex flex-wrap gap-2"}>
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={isOn(o)}
            onClick={() => onPick(o)}
            className={`min-h-12 px-3.5 rounded-[10px] border-2 text-base font-medium ${isOn(o) ? "bg-brand border-brand text-white" : "bg-white border-[#b8b8b8] text-ink"}`}
          >
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  );
}


/** The optional trip questions asked after the contact step. Each answer saves to the lead as it is given. */
/** `known`: answers the coupon form already collected. They are shown as answered or left out here. */
export default function CouponFollowUps({ leadId, offline = false, known = {} }: { leadId: string; offline?: boolean; known?: Record<string, string> }) {
  const [x, setX] = useState<Extras>(known);
  const input = "h-13 rounded-[10px] border-2 border-[#b8b8b8] px-3.5 text-[17px] w-full";
  const group = "rounded-2xl border border-line bg-white p-4 flex flex-col gap-4";
  const h = "font-display font-extrabold text-xl";

  // The lead is held briefly so these follow-up answers reach sales with it. When the visitor leaves
  // (closes the tab or moves to another page), tell the server to send it now.
  useEffect(() => {
    if (offline) return;
    const done = () => {
            try { navigator.sendBeacon("/api/leads/finish", new Blob([JSON.stringify({ id: leadId })], { type: "application/json" })); } catch { /* the hold still sends it */ }
    };
    window.addEventListener("pagehide", done);
    return () => { window.removeEventListener("pagehide", done); done(); };
  }, [leadId, offline]);
  // Follow-up answers save one at a time, as they are given.
  function ans(key: string, value: string | string[]) {
    setX((prev) => ({ ...prev, [key]: value }));
    track("coupon_extra_answer", { lead_id: leadId, question: key });
    void saveLead(leadId, { extras: { [key]: value } });
  }
  const str = (k: string) => (typeof x[k] === "string" ? (x[k] as string) : "");
  const arr = (k: string) => (Array.isArray(x[k]) ? (x[k] as string[]) : []);
  const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((i) => i !== v) : [...list, v]);
  const single = (key: string, legend: string, options: string[], cols?: string) => (
    <Chips legend={legend} options={options} value={str(key)} onPick={(v) => ans(key, v)} cols={cols} />
  );
  const multi = (key: string, legend: string, options: string[]) => (
    <Chips legend={legend} options={options} value={arr(key)} onPick={(v) => ans(key, toggle(arr(key), v))} />
  );
  const textField = (key: string, label: string, opts?: { list?: string; placeholder?: string; autoComplete?: string }) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`x-${key}`} className="font-semibold text-[15px]">{label}</label>
      <input id={`x-${key}`} list={opts?.list} placeholder={opts?.placeholder} autoComplete={opts?.autoComplete ?? "off"} defaultValue={str(key)}
        onBlur={(e) => { const v = e.target.value.trim().slice(0, 200); if (v !== str(key)) ans(key, v); }} className={input} />
    </div>
  );


  return (
      <div className="flex flex-col gap-5">
        <div>
          <h2 className="font-display font-extrabold text-2xl">Help us find more for your trip</h2>
          <p className="text-muted">Optional. The more we know, the more discounts we can match. Each answer saves as you tap.</p>
        </div>

        <section className={group}>
          <h3 className={h}>Who is coming</h3>
          {known.adults ? null : single("adults", "Adults", ADULTS, "grid grid-cols-6 gap-2")}
          {known.adults ? null : single("children", "Children", KIDS, "grid grid-cols-5 gap-2")}
          {single("last_visit", "When did you last visit Branson?", LAST_VISIT)}
          {multi("occasion", "Celebrating or coming for something?", OCCASION)}
        </section>

        <section className={group}>
          <h3 className={h}>Where you are staying</h3>
          {single("nights", "How many nights?", NIGHTS)}
          {known.lodging_booked ? null : single("lodging_booked", "Is your lodging booked?", YESNO, "grid grid-cols-2 gap-2")}
          {str("lodging_booked") === "Yes" ? (
            <>
              {single("lodging_type", "What kind of place?", LODGE_BOOKED)}
              {textField("lodging_where", "Where are you staying?", { list: "places", placeholder: "Resort or hotel name" })}
              <datalist id="places">{PLACES.map((o) => <option key={o} value={o} />)}</datalist>
            </>
          ) : null}
          {str("lodging_booked") === "No" ? multi("lodging_interest", "What are you looking for?", LODGE_WANT) : null}
        </section>

        <section className={group}>
          <h3 className={h}>Shows and attractions</h3>
          {single("shows_booked", "Have you booked any shows?", YESNO, "grid grid-cols-2 gap-2")}
          {str("shows_booked") === "Yes" ? single("shows_how", "How did you book them?", HOW_BOOKED) : null}
          {textField("shows_wanted", "Which shows would you like to see?", { placeholder: "Show names, or the kind of show" })}
          {single("attractions_booked", "Have you booked any attractions?", YESNO, "grid grid-cols-2 gap-2")}
          {str("attractions_booked") === "Yes" ? single("attractions_how", "How did you book them?", HOW_BOOKED) : null}
          {multi("attractions", "Attractions you are interested in", ATTRACTIONS)}
          {multi("activities", "Things you like to do", ACTIVITIES)}
        </section>

        <section className={group}>
          <h3 className={h}>Anything else</h3>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="x-notes" className="font-semibold text-[15px]">Notes about your trip</label>
            <textarea id="x-notes" rows={3} defaultValue={str("notes")} onBlur={(e) => { const v = e.target.value.trim().slice(0, 1000); if (v !== str("notes")) ans("notes", v); }} className="rounded-[10px] border-2 border-[#b8b8b8] px-3.5 py-2.5 text-[17px] w-full" />
          </div>
          <p className="font-semibold text-[15px]">Mailing address, if you would like coupon guides by mail</p>
          {textField("address", "Street address", { autoComplete: "street-address" })}
          <div className="grid grid-cols-[1fr_5rem_6.5rem] gap-2">
            {textField("city", "City", { autoComplete: "address-level2" })}
            {textField("state", "State", { autoComplete: "address-level1" })}
            {textField("zip", "ZIP", { autoComplete: "postal-code" })}
          </div>
        </section>

      </div>
  );
}
