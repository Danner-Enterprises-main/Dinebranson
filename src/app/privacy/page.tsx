import type { Metadata } from "next";
import LegalPage, { COMPANY, type LegalSection } from "../../components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How DineBranson.com collects, uses and shares personal information.",
  alternates: { canonical: "/privacy" },
};

const sections: LegalSection[] = [
  {
    heading: "Information we collect",
    body: [
      "Information you give us when you request coupons:",
      [
        "First name, mobile phone number and email address.",
        "Trip details: when you plan to visit, how many people are traveling, and whether anyone in your group is 50 or older.",
        "Optional details you choose to add afterward: where you are staying, what you plan to do, and memberships such as a timeshare, travel club, AAA or AARP.",
        "Your choices about receiving calls, text messages and our e-newsletter.",
      ],
      "Information restaurant owners and managers give us when they claim or edit a listing:",
      [
        "Email address used to sign in, your name, a contact phone number and your role at the restaurant.",
        "Listing content you submit, such as a description, phone number, website, hours and offers. Listing content is published on the site.",
      ],
      "Information collected automatically:",
      [
        "The page you were on when you submitted a form, and advertising tags in the link that brought you here (for example utm_source, gclid, msclkid or fbclid), so we know which ad or site referred you.",
        "Standard technical data recorded by our hosting provider, such as IP address, browser type, pages requested and the date and time.",
      ],
    ],
  },
  {
    heading: "Cookies and similar technologies",
    body: [
      "We use a cookie to keep restaurant owners signed in to the owner portal. It is required for the portal to work.",
      "We may use analytics and advertising measurement tools to understand how the site is used and how our advertising performs. These tools may set cookies or use similar identifiers. You can block or delete cookies in your browser settings; the public pages of the site will still work.",
    ],
  },
  {
    heading: "How we use information",
    body: [
      [
        "To send the coupons and offers you asked for.",
        "To contact you by phone, text message or email about Branson dining, shows, attractions, lodging and vacation packages. Some vacation packages we offer are priced on the condition that you attend a sales presentation; any such condition is explained before you buy.",
        "To verify that a person claiming a restaurant listing is authorized to manage it, and to publish and maintain listings.",
        "To measure and improve our site and advertising, prevent fraud and abuse, and keep the site secure.",
        "To comply with law and enforce our Terms of Service.",
      ],
    ],
  },
  {
    heading: "Calls and text messages",
    body: [
      "If you check the consent box on the coupon form, you agree to receive promotional calls and text messages from us at the number you provide, including calls and texts placed with an automatic dialing system or a prerecorded voice. Consent is not a condition of any purchase. Message frequency varies. Message and data rates may apply.",
      "Reply STOP to any text message to stop receiving texts, or HELP for help. You can also call (888) 995-8717 to be removed from our call and text lists.",
      "We do not share mobile phone numbers or text-message consent with third parties or affiliates for their own marketing.",
    ],
  },
  {
    heading: "How we share information",
    body: [
      [
        "Service providers that host the site, store our data, send email and text messages, and operate our phone system, who may use the information only to provide those services to us.",
        "Our affiliated Save on Branson brands, to fulfill your request and tell you about related Branson offers.",
        "Businesses that fulfill something you ask for, such as a theater, attraction or lodging provider for a reservation you make.",
        "Authorities or other parties when required by law, or to protect the rights, property or safety of our company, our customers or others.",
        "A successor company if our business or assets are sold or merged.",
      ],
    ],
  },
  {
    heading: "Your choices",
    body: [
      [
        "Email: use the unsubscribe link in any marketing email.",
        "Text messages: reply STOP.",
        "Phone calls: ask the caller to place you on our do-not-call list, or call (888) 995-8717.",
        "Access, correction or deletion: call (888) 995-8717 and tell us what you would like. We will verify your identity before acting on a request.",
        "Restaurant owners can change their listing content at any time in the owner portal.",
      ],
      "Depending on the state you live in, you may have additional rights over your personal information, such as the right to know what we hold, to have it corrected or deleted, or to opt out of certain uses. We will honor requests as required by the law that applies to you and will not treat you differently for making one.",
    ],
  },
  {
    heading: "How long we keep information",
    body: [
      "We keep coupon requests and contact information for as long as needed to serve you and for our business records, and we keep records of consent and opt-out requests for as long as the law requires. Owner portal accounts and edit history are kept while the account is active and for a reasonable period afterward.",
    ],
  },
  {
    heading: "Security",
    body: [
      "We use reasonable technical and organizational safeguards, including encrypted connections and access controls, to protect personal information. No website or transmission is completely secure, and we cannot guarantee absolute security.",
    ],
  },
  {
    heading: "Children",
    body: [
      "This site is intended for adults planning travel. It is not directed to children under 13, and we do not knowingly collect personal information from them. If you believe a child has given us information, call us and we will delete it.",
    ],
  },
  {
    heading: "Links to other sites",
    body: [
      "Restaurant pages link to restaurant websites, maps and other sites we do not control. Their privacy practices are their own.",
    ],
  },
  {
    heading: "Changes to this policy",
    body: [
      "We may update this policy. When we do, we will change the effective date at the top of this page. Significant changes will be noted on the site.",
    ],
  },
  {
    heading: "Contact us",
    body: [`${COMPANY}, Branson, Missouri. Phone: (888) 995-8717.`],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro={`DineBranson.com is operated by ${COMPANY} ("we", "us"). This policy explains what personal information we collect through this site, how we use it, and the choices you have.`}
      sections={sections}
    />
  );
}
