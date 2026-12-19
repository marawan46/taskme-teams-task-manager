import type { Metadata } from "next";
import { Geist_Mono, Plus_Jakarta_Sans, Roboto } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { ConfirmProvider } from "@/components/ui/confirm";

const plusJakartaHeading = Plus_Jakarta_Sans({
     subsets: ["latin"],
     weight: ["500", "600", "700", "800"],
     variable: "--font-heading-sans",
});

const roboto = Roboto({
     subsets: ["latin"],
     weight: ["400", "500", "700"],
     variable: "--font-body-sans",
});

const geistMono = Geist_Mono({
     subsets: ["latin"],
     variable: "--font-geist-mono",
});

export const metadata: Metadata = {
     title: "TaskMe — Team Task & Milestone Manager",
     description:
          "Plan milestones, assign work across roles, review deliverables, and keep personal tasks in one workspace.",
};

export default function RootLayout({
     children,
}: Readonly<{
     children: React.ReactNode;
}>) {
     return (
          <html
               lang="en"
               className={cn(
                    "h-full",
                    "antialiased",
                    roboto.variable,
                    plusJakartaHeading.variable,
                    geistMono.variable,
                    "font-sans",
               )}
          >
               <body className="min-h-full flex flex-col">
                    <ConfirmProvider>{children}</ConfirmProvider>
               </body>
          </html>
     );
}
