import type {
  BlogSeo,
  BlogInlineLink,
  BlogContentBlock,
  BlogSection,
  BlogFaqItem,
  BlogAuthorNote,
  BlogReference,
  BlogPost,
} from '@/types';

export type {
  BlogSeo,
  BlogInlineLink,
  BlogContentBlock,
  BlogSection,
  BlogFaqItem,
  BlogAuthorNote,
  BlogReference,
  BlogPost,
};

export const BLOGS: BlogPost[] = [
  {
    slug: 'india-medical-visa-for-saudi-patients',
    title: 'India Is Changing Its Medical Visa Rules. Here Is How Saudi Patients Apply.',
    excerpt:
      "Saudi patients: how to apply for an Indian medical visa, which documents you need, how attendants travel, and what India's new M-1 and M-2 visas change.",
    category: 'Medical Visa',
    lastReviewed: 'December 2026',
    reviewedBy: 'Your Medicare Trip',
    publishedAt: '2026-12-01',
    readMins: 6,
    coverImage: '/images/hero/airport.jpg',
    coverImageAlt: 'India Medical Visa for Saudi Patients: 2026 Guide',
    seo: {
      metaTitle: 'India Medical Visa for Saudi Patients: 2026 Guide',
      metaDescription:
        "Saudi patients: how to apply for an Indian medical visa, which documents you need, how attendants travel, and what India's new M-1 and M-2 visas change.",
      focusKeyword: 'india medical visa for saudi patients',
      secondaryKeywords: [
        'india e-medical visa',
        'medical attendant visa india',
        'india medical visa documents',
        'M-1 visa india 2026',
        'medical visa for treatment in india from saudi arabia',
      ],
    },
    intro: [
      {
        type: 'paragraph',
        text: "On November 11, 2026, India's Ministry of Home Affairs announced a major rework of the country's visa system, including new categories for medical patients and the relatives who travel with them. The ministry said the new system should be operating by the end of the year.",
      },
      {
        type: 'paragraph',
        text: 'If you are a Saudi patient planning treatment in India, you do not have to wait for the change to settle. You do need to know which visa to apply for, which letter the hospital must send you, and how the change might look on the application portal this month. This is the version we would explain on a call.',
      },
    ],
    sections: [
      {
        id: 'do-saudi-patients-need-a-medical-visa',
        heading: 'Do Saudi Patients Need a Medical Visa to Be Treated in India?',
        blocks: [
          {
            type: 'paragraph',
            text: 'In practice, yes. A tourist-style visa is not meant for planned treatment, and some Indian hospitals will not register a foreign patient who arrives without a medical visa. Tata Memorial Hospital says so on its own international patients page, and other hospitals apply similar rules.',
          },
          {
            type: 'paragraph',
            text: "Most Saudi patients apply online for the e-Medical Visa through the Government of India's official portal, indianvisaonline.gov.in. The e-Visa depends on the passport you hold, not on where you live. An expatriate living in Riyadh on another country's passport is assessed on that passport, so check that your passport's country is on the e-Visa list before you start. Holders of Pakistani passports, and people of Pakistani origin, cannot use the e-Visa and apply through an Indian mission or its visa centre instead.",
          },
        ],
      },
      {
        id: 'what-is-changing-with-indias-medical-visas',
        heading: "What Is Changing With India's Medical Visas?",
        blocks: [
          {
            type: 'paragraph',
            text: "Under the November announcement, India's main visa categories fall from 13 to nine and the sub-categories from 49 to 23. Application forms lose roughly 65 to 70 percent of their fields, which should make the paperwork shorter for everyone, patients included.",
          },
          {
            type: 'paragraph',
            text: 'For patients, the new labels matter most. M-1 covers treatment outside the AYUSH systems of traditional medicine, and M-2 is the visa for the medical attendants who accompany an M-1 patient. M-3 and M-4 are the matching categories for AYUSH treatment and its attendants. One year with multiple entries is the default validity, including for the electronic versions. The government linked the changes to its Heal in India initiative, which promotes medical travel.',
          },
          {
            type: 'paragraph',
            text: 'A short-term Visitor Visa, called V-1, replaces the old Tourist Visa. It lists medical consultations and short-term treatment among its purposes, for stays of 30 days with multiple entries. For any planned procedure that involves a hospital admission, we would still apply under the medical category and confirm the choice with the hospital first.',
          },
        ],
      },
      {
        id: 'what-does-the-change-mean-if-you-apply-this-month',
        heading: 'What Does the Change Mean If You Apply This Month?',
        blocks: [
          {
            type: 'paragraph',
            text: 'The ministry said its IT systems were still being updated, so the portal may show the old names, the new names or a mix while the switch happens. Choose the medical and medical attendant options it offers and read the description before you pay.',
          },
          {
            type: 'paragraph',
            text: "Be careful with anyone offering a fast-track M-1. The official application is online and the fee is shown on the portal. Rumours travel faster than rules, so check the portal on the day you apply and do not rely on a screenshot from a group chat. If you are unsure which option fits your case, ask the hospital's international patient team before you submit.",
          },
        ],
      },
      {
        id: 'what-documents-do-you-need',
        heading: 'What Documents Do You Need?',
        blocks: [
          {
            type: 'paragraph',
            text: "Requirements can differ slightly between categories, so treat this as a working checklist and confirm it against the portal. You will need a passport with at least six months of validity and blank pages, a scan of the passport photo page, and a recent digital photograph that meets the portal's size and background rules. You will also need an email address you check often, because the approval is sent there, and your medical reports or a doctor's summary of the diagnosis.",
          },
          {
            type: 'paragraph',
            text: 'The item people forget is the hospital letter. Visa centres ask for a letter from the hospital in India that confirms the planned treatment and names both the patient and the attendant. It takes a person on the hospital side to produce it, so it should be requested the moment the treatment plan is agreed, not the week before travel. When you plan treatment with us, we request that letter from the partner hospital as soon as the plan is confirmed. You can see how this fits into the rest of the journey on our how it works page.',
            links: [
              {
                label: 'how it works page',
                href: '/how-it-works',
              },
            ],
          },
        ],
      },
      {
        id: 'how-do-you-apply-step-by-step',
        heading: 'How Do You Apply, Step by Step?',
        blocks: [
          {
            type: 'paragraph',
            text: 'First, get a treatment plan and a hospital confirmation. Send your reports for review, agree the procedure and ask for the hospital letter before you open the visa form.',
          },
          {
            type: 'paragraph',
            text: 'Second, check eligibility on the official portal and make sure your passport nationality is listed for medical and medical attendant visas. Third, fill in the online form carefully. Names, passport numbers and dates must match your passport exactly, and the photo must meet the rules.',
          },
          {
            type: 'paragraph',
            text: 'Fourth, upload the photo, the passport scan and the hospital letter, then pay the fee shown for your nationality. Fees are set by country, so use the figure on the portal rather than one quoted in a forum. Fifth, save the approval and print a copy. Carry a paper copy and a copy on your phone.',
          },
          {
            type: 'paragraph',
            text: 'Book flights only after the approval arrives, or choose a fare you can change.',
          },
        ],
      },
      {
        id: 'how-do-family-members-travel-with-you',
        heading: 'How Do Family Members Travel With You?',
        blocks: [
          {
            type: 'paragraph',
            text: "Up to two attendants can accompany a patient who holds an e-Medical Visa. They apply for the medical attendant visa, which is linked to the patient's visa and becomes M-2 under the new system. An attendant cannot apply until the patient has been approved, and the attendant's form asks for the patient's visa details. A mismatch between the two is a common cause of delay or refusal.",
          },
          {
            type: 'paragraph',
            text: 'Patient and attendants should plan to travel together on the same itinerary. If an attendant needs to arrive later or swap with another relative, tell your coordinator early, because a change of person may need a fresh application. For an operation such as a knee or hip replacement, we recommend that the attendant stays for the whole recovery and not only the hospital days.',
          },
        ],
      },
      {
        id: 'what-mistakes-delay-a-medical-visa',
        heading: 'What Mistakes Delay a Medical Visa?',
        blocks: [
          {
            type: 'paragraph',
            text: "Most delays come from small mismatches. A name spelt one way on the passport and another way on the form. A photo that fails the background rule. A patient's visa number typed wrongly on the attendant form. A hospital letter that names the patient but forgets the attendant. And the wrong category, chosen because a relative said to just use tourist.",
          },
          {
            type: 'paragraph',
            text: 'One more mistake deserves its own mention: fixing a surgery date before the visa exists. Surgery dates move easily. Visas do not. Set the date after the approval arrives.',
          },
        ],
      },
      {
        id: 'how-early-should-you-apply',
        heading: 'How Early Should You Apply?',
        blocks: [
          {
            type: 'paragraph',
            text: 'Official processing times vary, and we would rather not quote a number that looks precise and then turns out wrong. Some applicants hear back within days. Others wait longer, especially when a document needs correcting. We ask patients to start three to four weeks before they want to travel and to treat anything faster as a bonus.',
          },
        ],
      },
      {
        id: 'what-happens-when-you-land-in-india',
        heading: 'What Happens When You Land in India?',
        blocks: [
          {
            type: 'paragraph',
            text: 'From Saudi Arabia, most patients reach Chandigarh via Delhi. Immigration officers check that your purpose of travel matches your visa, so carry the approval, your passport, the hospital letter and your medical reports in your hand luggage. If your stay runs long or needs extending, extensions and registration are handled inside India by the Foreigners Regional Registration Office, and your coordinator can tell you whether any registration applies to your case.',
          },
          {
            type: 'paragraph',
            text: 'With us, a coordinator arranges airport pickup and your transfer to the hospital. You can see what the Chandigarh and Mohali area is like on our destination page.',
            links: [
              {
                label: 'destination page',
                href: '/destination',
              },
            ],
          },
        ],
      },
    ],
    aboutAuthor: {
      heading: 'About the Author',
      paragraphs: [
        {
          text: 'Written by the Your Medicare Trip content team. Your Medicare Trip is a medical travel service that coordinates treatment for international patients at partner hospitals in Chandigarh and Mohali, India. Medically reviewed by [Dr. NAME, specialty, NMC registration no.]. This article is general information and not immigration or legal advice. Visa rules change, so check the official portal on the day you apply. See our work at yourmedicaretrip.com/guides.',
          links: [
            {
              label: 'yourmedicaretrip.com/guides',
              href: '/guides',
            },
          ],
        },
      ],
    },
    faqs: [
      {
        question: 'What did India announce on November 11, 2026?',
        answer:
          "India's Ministry of Home Affairs announced a visa rework that cuts the main categories from 13 to nine, shortens application forms by about 65 to 70 percent, and creates new medical visas called M-1 for patients and M-2 for their attendants. The ministry said the new system should operate by the end of 2026.",
      },
      {
        question: 'Do Saudi citizens need a visa for medical treatment in India?',
        answer:
          'Yes. Planned treatment should be done on a medical visa, applied for online through the official government portal. Confirm that your passport nationality is on the e-Visa list before you start.',
      },
      {
        question: 'How many family members can travel with a patient?',
        answer:
          "Up to two attendants can travel on medical attendant visas linked to the patient's visa. The patient must be approved first.",
      },
      {
        question: 'What documents do I need for an Indian medical visa?',
        answer:
          'A passport valid for at least six months, a scan of the photo page, a digital photograph, an email address, your medical reports and a letter from the Indian hospital naming the patient and the attendant.',
      },
      {
        question: 'How early should I apply for an Indian medical visa?',
        answer:
          'We suggest three to four weeks before travel. Processing times vary, and corrections add days.',
      },
      {
        question: 'Can I enter India on a tourist visa and have treatment later?',
        answer:
          'We advise against it. Some hospitals will not register you as a patient on a non-medical visa, and a mismatch between your visa and your purpose can cause trouble at immigration.',
      },
    ],
    references: [
      {
        label: 'Business Today: India Overhauls Visa Rules, November 11, 2026',
        url: 'https://www.businesstoday.in/',
      },
      {
        label: 'Government of India: Official e-Visa Portal',
        url: 'https://indianvisaonline.gov.in/',
      },
      {
        label: 'VFS Global India: Medical Visa Checklist, 2026 Edition',
        url: 'https://visa.vfsglobal.com/',
      },
      {
        label: 'Tata Memorial Hospital: International Patients',
        url: 'https://tmc.gov.in/',
      },
      {
        label: 'VisaMind: India Medical Visa Guide',
        url: 'https://visamind.com/',
      },
    ],
  },
];
