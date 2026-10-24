import Footer from "@/components/landing/Footer";
import Header from "@/components/landing/Header";


export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col">

      {/* HEADER */}
      <Header />

      {/* PAGE */}
      <main className="flex-1">
        {children}
      </main>

      {/* FOOTER */}
      <Footer />

    </div>
  );
}