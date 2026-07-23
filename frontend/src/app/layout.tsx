import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import Sidebar from "@/components/Sidebar";
import TopNav from "@/components/TopNav";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ObserveAI | Premium SRE Platform",
  description: "Autonomous AI-driven observability and incident resolution.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} dark bg-background text-foreground antialiased selection:bg-primary selection:text-primary-foreground flex h-screen overflow-hidden`}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <Sidebar />
          <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
            <TopNav />
            <main className="flex-1 overflow-auto bg-background/50 backdrop-blur-3xl relative z-0">
              {children}
            </main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
