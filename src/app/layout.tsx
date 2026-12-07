import "./globals.css";

// Pure pass-through: the [locale] layout below renders <html>, <body>,
// metadata, fonts, and providers. This layout only keeps the global CSS import.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
