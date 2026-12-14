import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Nunito } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { IntroLoader } from "@/components/IntroLoader";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nissi School — Pakala | Preparing Your Child for Tomorrow",
  description:
    "Nissi School, Pakala, Tirupati District, Andhra Pradesh (KG to Class VII). Govt. of AP Recognised (Rc. No. 1417/C3/2023, UDISE: 28234201052).",
  manifest: "/manifest.json",
  icons: {
    icon: "/images/nissi-logo.png",
    shortcut: "/images/nissi-logo.png",
    apple: "/images/nissi-logo.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#B92B27",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${nunito.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF6EE] text-[#2B1D12] selection:bg-[#D4A83C]/30 selection:text-[#2B1D12]">
        <IntroLoader />
        <Providers>
          <div className="flex-1 pb-24 md:pb-0">{children}</div>
        </Providers>
      </body>
    </html>
  );
}
