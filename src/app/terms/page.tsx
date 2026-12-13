import type { Metadata } from "next";
import LegalPage, { COMPANY, type LegalSection } from "../../components/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms that apply to using DineBranson.com.",
  alternates: { canonical: "/terms" },
};

const sections: LegalSection[] = [
  {
    heading: "Using this site",
    body: [
      "DineBranson.com is a guide to restaurants in the Branson, Missouri area and a way to request free Branson coupons. By using the site you agree to these terms and to our Privacy Policy. If you do not agree, please do not use the site.",
      "You must be at least 18 years old to request coupons or to create an owner account.",
    ],
  },
  {
    heading: "Restaurant information",
    body: [
      "Listings are provided for general information. Hours, menus, prices, offers and whether a restaurant is open can change without notice, and some details are supplied by the restaurants themselves. We do not guarantee that any listing is accurate, complete or current. Please confirm important details with the restaurant before you go.",
      "A listing is not an endorsement. Listings marked as sponsored or featured are paid placements. We are not responsible for the food, service, conduct or premises of any restaurant.",
    ],
  },
  {
    heading: "Coupons and offers",
    body: [
      "Coupons are free to request and no purchase is required to receive them. Each coupon or offer is subject to its own terms, such as expiration dates, blackout dates and limits, and to availability. Coupons have no cash value and may be changed or withdrawn at any time. The business named on a coupon is responsible for honoring it.",
      "When you request coupons, a Save on Branson representative may contact you about shows, attractions, lodging and vacation packages. Some packages are priced on the condition that you attend a sales presentation and meet eligibility requirements; those conditions are explained before you buy, and the terms you are given at purchase control.",
    ],
  },
  {
    heading: "Calls, texts and email",
    body: [
      "If you give consent on the coupon form, we may contact you by phone and text message as described in our Privacy Policy, including by automatic dialing system or prerecorded voice. Consent is not a condition of purchase. Reply STOP to end text messages and HELP for help. Message and data rates may apply. Mobile carriers are not liable for delayed or undelivered messages.",
    ],
  },
  {
    heading: "Restaurant owner accounts",
    body: [
      [
        "You may claim and manage a listing only if you own the restaurant or are authorized by its owner to act for it. We may ask for proof and may approve, decline or revoke a claim at our discretion.",
        "You are responsible for the accuracy of what you post and for having the right to post it, including photos, menus, logos and offers. Do not post anything false, misleading, unlawful or infringing.",
        "You keep ownership of your content. You grant us a non-exclusive, royalty-free license to display, reproduce, adapt for formatting and distribute it on DineBranson.com and in our marketing for the site and for Branson coupons, for as long as it remains on your listing.",
        "We may edit, hide or remove listing content, and suspend or close an account, if we believe these terms have been broken or the content could mislead diners.",
        "A basic listing is free. Any paid placement will be offered under separate written terms.",
        "Keep your sign-in email secure. You are responsible for activity under your account.",
      ],
    ],
  },
  {
    heading: "Acceptable use",
    body: [
      "You agree not to:",
      [
        "Submit false information or request coupons for someone else without their permission.",
        "Copy, scrape or harvest listings or other content in bulk, or use automated tools to access the site, except for ordinary search engine indexing.",
        "Interfere with the site's operation or security, or try to access accounts or data that are not yours.",
        "Use the site for any unlawful purpose.",
      ],
    ],
  },
  {
    heading: "Intellectual property",
    body: [
      "The site, its design, text and compilation of listings are owned by us or our licensors and are protected by law. Restaurant names, logos and trademarks belong to their owners and are used to identify those businesses. You may view and print pages for your own personal, non-commercial use.",
      "If you believe content on the site infringes your copyright, call (888) 995-8717 with a description of the work and where it appears, and we will review it.",
    ],
  },
  {
    heading: "Links to other sites",
    body: [
      "The site links to restaurant websites, maps, ordering services and other third-party sites. We do not control them and are not responsible for their content or practices.",
    ],
  },
  {
    heading: "Disclaimers",
    body: [
      'The site and everything on it are provided "as is" and "as available", without warranties of any kind, express or implied, including warranties of merchantability, fitness for a particular purpose and non-infringement. We do not warrant that the site will be uninterrupted or error-free.',
    ],
  },
  {
    heading: "Limitation of liability",
    body: [
      "To the fullest extent permitted by law, we and our owners, employees and affiliates will not be liable for any indirect, incidental, special, consequential or punitive damages, or for any loss arising from your dealings with a restaurant or other third party, arising out of your use of the site. Our total liability for any claim relating to the site will not exceed one hundred U.S. dollars. Some states do not allow certain limitations, so parts of this section may not apply to you.",
    ],
  },
  {
    heading: "Indemnity",
    body: [
      "If you post content to the site or break these terms, you agree to defend and hold us harmless from claims, losses and expenses, including reasonable attorneys' fees, that result.",
    ],
  },
  {
    heading: "Governing law",
    body: [
      "These terms are governed by the laws of the State of Missouri, without regard to its conflict-of-law rules. Any dispute relating to the site or these terms will be brought in the state or federal courts serving Taney County, Missouri, and you consent to their jurisdiction.",
    ],
  },
  {
    heading: "Changes to these terms",
    body: [
      "We may update these terms. The effective date at the top of this page shows when they last changed. Continuing to use the site after a change means you accept the updated terms.",
    ],
  },
  {
    heading: "Contact us",
    body: [`${COMPANY}, Branson, Missouri. Phone: (888) 995-8717.`],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      intro={`These terms are an agreement between you and ${COMPANY} ("we", "us"), the operator of DineBranson.com.`}
      sections={sections}
    />
  );
}
