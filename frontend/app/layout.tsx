import type { Metadata } from "next";
import "./globals.css";
import { LangProvider } from "@/lib/i18n/langContext";
import { AuthProvider } from "@/lib/auth/AuthProvider";
import { INSTANCE_NAME } from "@/config/instance";

export const metadata: Metadata = {
  title: {
    default: `${INSTANCE_NAME} – Agricultural Intelligence Platform`,
    template: `%s | ${INSTANCE_NAME}`,
  },
  description:
    "Self-hosted platform for agriculture, soil analysis and environmental data. Soil sampling, lab analytics and GIS mapping.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased" data-scroll-behavior="smooth">
      <body className="min-h-full flex flex-col font-sans">
        <LangProvider>
          <AuthProvider>{children}</AuthProvider>
        </LangProvider>
      </body>
    </html>
  );
}