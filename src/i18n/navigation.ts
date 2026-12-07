import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

// Locale-aware navigation: Link/useRouter/usePathname/redirect that keep the
// current locale (FE-02 wires the navbar, footer, and section links to these).
export const { Link, redirect, usePathname, useRouter } =
  createNavigation(routing);
