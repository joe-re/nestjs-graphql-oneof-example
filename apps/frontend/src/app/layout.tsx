import type { Metadata } from "next";
import { GraphQLProvider } from "@/lib/urql-provider";

export const metadata: Metadata = {
  title: "EC Mini Site - Cart",
  description: "NextJS + GraphQL OneOf Demo - Shopping Cart",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <GraphQLProvider>{children}</GraphQLProvider>
      </body>
    </html>
  );
}
