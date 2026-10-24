"use client";

import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col">

      {/* GLOBAL HEADER (reused from landing) */}
      <Header />

      <div className="flex flex-1">

        {/* MAIN */}
        <main className="flex-1 p-6">
          {children}
        </main>

      </div>

      {/* FOOTER (shared) */}
      <Footer />

    </div>
  );
}