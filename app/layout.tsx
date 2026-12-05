import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProgressProvider from "@/components/ProgressProvider";
import { getSessionUser } from "@/lib/session";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "PrepTrack · Coding Interview Prep Tracker",
    template: "%s | PrepTrack",
  },
  description:
    "Practise coding interview problems by topic and difficulty, mark them solved and track your progress.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // read the session on the server so the navbar knows who is logged in
  const user = await getSessionUser();

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <ProgressProvider>
          <Navbar user={user ? { name: user.name, role: user.role } : null} />
          <main className="flex-1">{children}</main>
          <Footer />
        </ProgressProvider>
      </body>
    </html>
  );
}
