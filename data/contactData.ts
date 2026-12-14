import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_WHATSAPP } from '@/constants';

export const COMPANY_CONTACT = {
  companyName: 'YOUR MEDICARE TRIP PRIVATE LIMITED',
  cin: 'U79110PB2026PTC070193',
  registeredOffice: 'PLOT NO. 1563-C, SECTOR 82, JLPL, SAS NAGAR, MOHALI',
  phone: CONTACT_PHONE_DISPLAY,
  phoneHref: `tel:+${CONTACT_PHONE_WHATSAPP}`,
  email: 'yourmedicaretrip@gmail.com',
  emailHref: 'mailto:yourmedicaretrip@gmail.com',
} as const;

export const CONTACT_CTA = {
  headingBefore: 'Ready to plan',
  headingAccent: 'your treatment?',
  actions: [
    {
      title: 'Schedule a free 30 minute consultation',
      badge: 'FREE',
    },
  ],
};
