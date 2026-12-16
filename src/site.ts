// Site-wide facts used by several pages. Change them here, not in the pages.
export const site = {
  name: 'Lukas Mühlenbeck',
  // How the site calls itself, for example at the end of every page title.
  brand: 'Frag Lukas',
  role: 'Senior Webentwickler',
  // TODO: replace with the real contact address before going live.
  email: 'kontakt@fraglukas.com',
  // Where the contact form on /kontakt sends messages: a Formspree form (formspree.io), which emails
  // them on. The form posts its fields as multipart form data and expects a 2xx answer. Formspree
  // reads some names specially: email (Reply-To), subject (subject line) and _gotcha (spam trap).
  // While this is empty, the form opens the visitor's email program instead.
  contactFormEndpoint: 'https://formspree.io/f/xkjbzbgo',
};

// Service pages, in the order they appear in the navigation and on the home page.
export const services = [
  {
    href: '/ki-code-audit-refactoring',
    nav: 'KI-Code Audit',
    title: 'KI-Code Audit & Refactoring',
    summary:
      'Mit KI gebauter Prototyp oder Vibe-Coding-Projekt? Ich prüfe den Code auf Sicherheit, Wartbarkeit und Betriebsfähigkeit und mache ihn produktionsreif.',
  },
  {
    href: '/legacy-code-modernisieren',
    nav: 'Legacy-Modernisierung',
    title: 'Legacy Code modernisieren',
    summary:
      'Bestehende Webanwendungen schrittweise sanieren, technische Schulden abbauen und auf einen aktuellen Stand bringen, ohne die Geschäftslogik zu gefährden.',
  },
  {
    href: '/web-wartung-technisches-seo',
    nav: 'Wartung & SEO',
    title: 'Wartung, Performance & technisches SEO',
    summary:
      'Laufende Wartung und Support für deine Web-App, dazu Core Web Vitals, Ladezeit und technisches SEO, damit dein Produkt stabil läuft und gefunden wird.',
  },
] as const;
