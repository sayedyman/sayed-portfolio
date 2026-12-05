// FAQ content for the About page. Single source of truth: the visible FAQ
// section in (site)/about/page.tsx and the FAQPage JSON-LD in
// (site)/about/layout.tsx both render from this list, so the schema and
// the page can never drift apart.
export type FaqItem = {
  question: string;
  answer: string;
};

export const ABOUT_FAQ: FaqItem[] = [
  {
    question: 'What services do you offer?',
    answer:
      'Website design, landing page design, app design, and UX audits — including usability reviews, website and web app design reviews, and UX and business analysis.',
  },
  {
    question: 'What do you deliver, and do you write code?',
    answer:
      'Design work is delivered in Figma. Code and programming implementation is not currently one of my services. I am transitioning into Design Engineering, combining design thinking with front-end development.',
  },
  {
    question: 'Who do you work with?',
    answer:
      'SaaS companies, startups, digital agencies, and businesses that need clear, usable websites and web apps.',
  },
  {
    question: 'What is your background?',
    answer:
      'I studied Sociology at Damanhour University and graduated in 2026. I was a UI/UX Designer and Team Leader at DEPI (Digital Egypt Pioneers Initiative) from November 2025 to July 2026, leading a team of four designers.',
  },
  {
    question: 'How do I start a project with you?',
    answer:
      'Use the contact page to describe your project, or reach out on LinkedIn.',
  },
];
