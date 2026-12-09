import { CONTACT_NUMBER, WHATSAPP_URL } from '@/constants';

export const COMPANY_CONTACT = {
  companyName: 'YOUR MEDICARE TRIP PRIVATE LIMITED',
  cin: 'U79110PB2026PTC070193',
  registeredOffice: 'PLOT NO. 1563-C, SECTOR 82, JLPL, SAS NAGAR, MOHALI',
  phone: CONTACT_NUMBER,
  phoneHref: `tel:+91${CONTACT_NUMBER}`,
  email: 'yourmedicaretrip@gmail.com',
  emailHref: 'mailto:yourmedicaretrip@gmail.com',
} as const;

export const CONTACT_CTA = {
  "headingBefore": "Ready to plan",
  "headingAccent": "your treatment?",
  "actions": [
    {
      "id": "consult",
      "title": "Schedule a free 30 minute consultation",
      "description": null,
      "badge": "FREE",
      "href": "#",
      "image": {
        "src": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=400&q=80",
        "width": 82,
        "height": 82
      }
    },
    {
      "id": "whatsapp",
      "title": "Chat on WhatsApp",
      "description": "Typical reply in 5 min",
      "badge": null,
      "href": WHATSAPP_URL,
      "image": {
        "src": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=400&q=80",
        "width": 82,
        "height": 82
      }
    }
  ]
};

export const GET_IN_TOUCH_MODAL = {
  "title": "Get world-class medical care abroad",
  "description": null,
  "ctaText": "Book a free consultation",
  "source": "Website",
  "subSource": "Home",
  "image": {
    "src": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80",
    "width": 1122,
    "height": 1402
  },
  "imageAlt": null
};
