import "./globals.css";
import { LocaleTransitionProvider } from "@/components/LocaleTransitionProvider";

// Pure pass-through: the [locale] layout below renders <html>, <body>,
// metadata, fonts, and providers. This layout only keeps the global CSS
// import and the locale-transition provider (which must sit above [locale]
// so its state survives a locale navigation).
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <LocaleTransitionProvider>
      {children}
    </LocaleTransitionProvider>
  );
}
