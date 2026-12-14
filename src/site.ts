// Site-wide facts used by several pages. Change them here, not in the pages.
export const site = {
  name: 'Lukas Mühlenbeck',
  role: 'Senior Webentwickler',
  // TODO: replace with the real contact address before going live.
  email: 'kontakt@lukasmuehlenbeck.dev',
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
      'Laufende Wartung und Support für Ihre Web-App, dazu Core Web Vitals, Ladezeit und technisches SEO, damit Ihr Produkt stabil läuft und gefunden wird.',
  },
] as const;
