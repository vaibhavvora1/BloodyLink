export const NAVIGATION = {
  brand: {
    name: 'Bloodlink',
    tagline: 'share life, give blood',
    logo: '/logo.svg',
    homePath: '/'
  },
  navbar: {
    center: [
      { label: 'Home', path: '/' },
      { label: 'About', path: '/about' },
      { label: 'How It Works', path: '/how-it-works' },
      { label: 'Find Donors', path: '/donors' },
      { label: 'Donate Blood', path: '/register?role=donor' },
      { label: 'FAQ', path: '/faq' },
      { label: 'Contact', path: '/contact' }
    ],
    cta: {
      label: 'Request Blood',
      path: '/patient/request'
    },
    auth: [
      { label: 'Login', path: '/login' },
      { label: 'Register', path: '/register' }
    ]
  },
  footer: {
    ctaBand: {
      heading: 'Every drop counts. Ready to make a difference?',
      subtext: 'Connect directly with verified voluntary donors or register to save a life.',
      primary: { label: 'Request blood', path: '/patient/request' },
      secondary: { label: 'Become a donor', path: '/register?role=donor' }
    },
    sections: [
      {
        id: 'quick-links',
        title: 'Quick Links',
        links: [
          { label: 'Home', path: '/' },
          { label: 'About', path: '/about' },
          { label: 'How It Works', path: '/how-it-works' },
          { label: 'FAQ', path: '/faq' }
        ]
      },
      {
        id: 'for-donors',
        title: 'For Donors',
        links: [
          { label: 'Become a Donor', path: '/register?role=donor' },
          { label: 'Donor Login', path: '/login?role=donor' },
          { label: 'Eligibility', path: '/eligibility' }
        ]
      },
      {
        id: 'for-patients',
        title: 'For Patients',
        links: [
          { label: 'Request Blood', path: '/patient/request' },
          { label: 'Patient Login', path: '/login?role=patient' },
          { label: 'Find Donors', path: '/donors' }
        ]
      },
      {
        id: 'legal',
        title: 'Legal',
        links: [
          { label: 'Privacy Policy', path: '/privacy-policy' },
          { label: 'Terms & Conditions', path: '/terms-and-conditions' },
          { label: 'Cookie Policy', path: '/cookie-policy' }
        ]
      }
    ]
  }
};

export const ROLE_LINKS = {
  donor: { dashboard: '/donor/dashboard', profile: '/donor/profile' },
  patient: { dashboard: '/patient/dashboard', profile: '/patient/profile' },
  admin: { dashboard: '/admin/dashboard', profile: '/admin/site-settings' }
};
