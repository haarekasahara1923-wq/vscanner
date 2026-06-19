import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "VehicleQR — Smart QR Contact System for Vehicles",
  description:
    "Register your vehicle with a QR code sticker. Let anyone scan and contact you instantly without revealing your number publicly.",
  keywords: ["vehicle QR", "car contact", "parking alert", "QR sticker", "vehicle owner"],
  openGraph: {
    title: "VehicleQR — Smart QR Contact System",
    description: "Scan a QR sticker to contact a vehicle owner instantly.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>{children}</body>
    </html>
  );
}
