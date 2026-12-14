import type { Metadata } from "next";
import { siteOrigin } from "@/lib/site";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart-provider";
import { AdminAuthRedirect } from "@/components/admin-auth-redirect";

const montserrat = Montserrat({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-montserrat",
});

export const metadata: Metadata = {
  metadataBase: siteOrigin ? new URL(siteOrigin) : undefined,
  robots: process.env.VERCEL_ENV === "preview" ? { index: false } : undefined,
  title: "Bulonera Agroindustrial",
  description: "Catálogo técnico, herramientas, bulonería y cotización para campo, taller e industria.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR">
      <body className={montserrat.variable}>
        <AdminAuthRedirect />
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
