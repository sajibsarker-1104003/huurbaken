export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';
export const WEB3FORMS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? '';

// Fictional contact data (test data only).
export const CONTACT = {
  phone: '+49 30 5557 0123',
  phoneHref: 'tel:+4930555701230',
  email: 'hallo@huurbaken.example',
  street: 'Beaconstraße 12',
  city: '10115 Berlin',
  country: 'Deutschland',
};
