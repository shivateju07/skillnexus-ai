import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SKILLNEXUS AI — AI-powered career learning platform",
  description:
    "Detailed career roadmaps, learning tracker, AI mentor, assessments, projects and career-readiness analytics for AI Engineer, Data Analyst, Software Engineer, Python Developer and ML Engineer paths.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
