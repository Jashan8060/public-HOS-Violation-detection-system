import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/lib/theme";
import { Toaster } from "sonner";
import { DevDebugPanel } from "@/components/DevDebugPanel";
import { AuthProvider } from "@/context/AuthContext";
import { Metadata } from "next";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MERIDIAN - Precision Compliance Platform",
  description: "Real-time Hours of Service monitoring and compliance verification",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning={true}>
      <body
        suppressHydrationWarning={true}
        className={`${inter.variable} ${outfit.variable} antialiased`}
      >
        <AuthProvider>
          <ThemeProvider>
            {children}
            <Toaster position="bottom-right" richColors closeButton />
            <DevDebugPanel />
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
