import { interTight, playfairDisplay, bebasNeue, spaceMono, albertSans } from "@/lib/fonts";
import "./globals.css";
import "./kks-theme.css";
import "../components/menu/menu.css";
import "../components/hero/hero.css";
import "../components/about/about.css";
import "../components/about/liquid-ether.css";
import "../components/stats/stats.css";
import Header from "@/components/header/Header";
import Cursor from "@/components/Cursor";
import Menu from "@/components/menu/Menu";
import { MenuProvider } from "@/components/menu/MenuContext";
import TalkModal from "@/components/talk/TalkModal";
import SmoothScroll from "@/lib/SmoothScroll";
import SectionReveal from "@/lib/SectionReveal";
import Preloader from "@/components/fx/Preloader";
import ScrollHUD from "@/components/fx/ScrollHUD";
import EasterEgg from "@/components/fx/EasterEgg";

export const metadata = {
  metadataBase: new URL("https://my-portfolio2-o.vercel.app"),
  title: "Krishna Kant Singh — Software Developer",
  description:
    "Software developer engineering web products end to end: resilient architecture, dependable APIs and refined interfaces.",
  openGraph: {
    title: "Krishna Kant Singh — Software Developer",
    description: "Full-stack products, resilient APIs and refined interfaces. Selected work, process and contact.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Krishna Kant Singh — Software Developer",
    description: "Full-stack products, resilient APIs and refined interfaces.",
  },
};

export const viewport = {
  themeColor: "#0a0a0a",
};

export default function RootLayout({ children }) {
  return (
    <html
      suppressHydrationWarning
      lang="en"
      className={`${interTight.variable} ${playfairDisplay.variable} ${bebasNeue.variable} ${spaceMono.variable} ${albertSans.variable} h-full antialiased`}
    >
      <head>
        {/* Runs before paint: skip the loader instantly on repeat visits (no flash) */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('kks-seen')}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans cursor-none" suppressHydrationWarning>
        <SmoothScroll />
        <SectionReveal />
        <Preloader />
        <MenuProvider>
          <Cursor />
          <ScrollHUD />
          <EasterEgg />
          <Header />
          <Menu />
          <TalkModal whatsapp={Boolean(process.env.WHATSAPP_NUMBER)} />
          <div id="smooth-wrapper">
            <div id="smooth-content">
              {children}
            </div>
          </div>
        </MenuProvider>
      </body>
    </html>
  );
}
