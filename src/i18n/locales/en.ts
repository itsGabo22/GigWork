import type { Translation } from '../types';

/**
 * English. Vocabulary (AGENTS.md): Client / Professional · contact / select / offer your service.
 * Never: employer, employee, applicant, "Apply", "guaranteed", "the best".
 */
const en: Translation = {
  common: {
    appName: 'GigWork',
    next: 'Next',
    skip: 'Skip',
    start: 'Get started',
    back: 'Back',
    close: 'Close',
    loading: 'Loading…',
    seeAll: 'See all',
    mockBadge: 'Sample data',
    city: 'City',
  },
  roles: {
    client: 'Client',
    professional: 'Professional',
  },
  intro: {
    tagline: 'Connect with professionals in your city',
    skipHint: 'Tap to continue',
    a11yLabel: 'GigWork welcome animation. Tap to continue.',
  },
  onboarding: {
    a11yProgress: 'Step {{current}} of {{total}}',
    slides: {
      what: {
        title: 'A meeting point in {{city}}',
        body: 'GigWork connects Clients who need a service with independent Professionals in your city.',
      },
      findOrOffer: {
        title: 'Find or offer services',
        body: 'Find Professionals by trade, or offer your service with your own rates and your own availability.',
      },
      safe: {
        title: 'Agree with peace of mind',
        body: 'Price, method and timing are agreed between Client and Professional. Share only what is needed.',
      },
    },
  },
  tabs: {
    home: 'Home',
    explore: 'Explore',
    requests: 'Requests',
    profile: 'Profile',
  },
  home: {
    greeting: 'Hi',
    subtitle: 'What do you need today in {{city}}?',
    opportunitiesTitle: 'Opportunities near you',
    tradesTitle: 'Popular trades',
    offerService: 'Offer my service',
    payPerDay: 'Paid per day',
    payPerJob: 'Paid per job',
    payPerHour: 'Paid per hour',
    postedAgo: '{{count}} h ago',
    neutralNote: 'The amount is proposed by the Client and agreed directly with the Professional.',
  },
  explore: {
    title: 'Explore',
    searchLabel: 'Search',
    searchPlaceholder: 'Search a trade or a Professional',
    professionalsTitle: 'Professionals in {{city}}',
    approxZone: 'Approx. zone: {{zone}}',
    viewProfile: 'View profile',
    contactHidden: 'Contact details are shown after you select the Professional.',
    rate: 'Own rate: {{amount}}',
  },
  requests: {
    title: 'Requests',
    emptyTitle: 'No requests yet',
    emptyBody:
      'Once you post what you need, Professionals who offer their service will show up here.',
    publish: 'Post a request',
  },
  profile: {
    title: 'Profile',
    guest: 'Guest',
    guestBody: 'You will be able to create your account in an upcoming version.',
    settings: 'Settings',
    designSystem: 'Design system (development)',
  },
  settings: {
    title: 'Settings',
    appearance: 'Appearance',
    theme: {
      label: 'Theme',
      system: 'System',
      light: 'Light',
      dark: 'Dark',
    },
    language: {
      label: 'Language',
      es: 'Español',
      en: 'English',
    },
    about: 'About',
    aboutBody:
      'GigWork is a contact portal: it does not set prices, does not direct how work is done and takes no cut of the service payment.',
    version: 'Version {{version}}',
  },
  trades: {
    electrician: 'Electrician',
    plumber: 'Plumber',
    webDeveloper: 'Web developer',
    cleaning: 'Cleaning',
    photographer: 'Photographer',
    constructionHelper: 'Construction helper',
    painter: 'Painter',
    tutor: 'Private tutor',
  },
  zones: {
    centro: 'Downtown',
    norte: 'North',
    sur: 'South',
    oriente: 'East',
  },
  mocks: {
    jobs: {
      constructionHelper: 'Construction helper',
      houseCleaning: 'Apartment cleaning',
      landingPage: 'Website for a local shop',
    },
  },
  a11y: {
    rating: 'Rating: {{value}} out of 5',
    avatar: 'Profile photo of {{name}}',
    themeToggle: 'Change theme. Current: {{mode}}',
    languageSwitch: 'Change language. Current: {{language}}',
    selected: 'selected',
  },
  designSystem: {
    title: 'Design system',
    buttons: 'Buttons',
    primary: 'Primary',
    action: 'Action',
    ghost: 'Secondary',
    loading: 'Loading',
    disabled: 'Disabled',
    inputs: 'Inputs',
    nameLabel: 'Name',
    namePlaceholder: 'Your name',
    phoneLabel: 'Phone',
    phoneError: 'Check the number: it must have 10 digits.',
    chips: 'Chips and badges',
    badgeNew: 'New',
    badgeVerified: 'Verified',
    badgePending: 'Pending',
    cards: 'Cards',
    cardTitle: 'Sample card',
    cardBody: 'Surface with a soft border and low elevation.',
    feedback: 'States',
    emptyTitle: 'Nothing here',
    emptyBody: 'This is a sample empty state.',
    colors: 'Colors',
    typography: 'Typography',
    sample: 'Connect with professionals in your city',
    currency: 'Currency',
  },
};

export default en;
