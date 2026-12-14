import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import "./marketing.css";

/** Header + footer for the actual marketing site (home, about, contact, privacy, terms) — see the note in app/layout.tsx on why these aren't in the root layout. */
export default function MarketingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="marketing-site min-h-screen overflow-x-clip bg-white text-black">
      <Header />
      {children}
      <Footer />
    </div>
  );
}
