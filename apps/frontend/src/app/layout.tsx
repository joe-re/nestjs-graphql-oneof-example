import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "GraphQL OneOf Example",
  description: "NextJS + GraphQL OneOf Demo",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
