import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SupabaseAuthHandler } from "@/components/auth/SupabaseAuthHandler";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://voicespread-app.vercel.app";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "VoiceSpread — Autonomous Voice-to-LinkedIn & X Ghostwriter for Founders",
  description:
    "Turn 60-second Telegram voice notes into high-signal LinkedIn 1080x1350 PDF carousels and X threads. Built for technical founders with a strict anti-slop quality gate.",
  alternates: {
    canonical: siteUrl,
  },
  keywords: [
    "voice to linkedin post",
    "turn voice notes into linkedin posts",
    "voice note to linkedin carousel",
    "linkedin carousel generator pdf",
    "1080x1350 linkedin carousel generator",
    "AI ghostwriter for founders",
    "ai linkedin ghostwriter",
    "telegram voice to linkedin",
    "telegram voice to x thread",
    "b2b executive ghostwriting software",
    "founder-led growth automation",
    "taplio alternative",
    "taplio alternative for founders",
    "taplio vs voicespread",
    "vector pdf carousel generator",
    "anti-slop ai content",
    "personal branding for ctos",
    "hands-free linkedin content",
    "audio to linkedin post generator",
  ],
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.png", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-icon.png",
  },
  openGraph: {
    title: "VoiceSpread — Talk for 60 Seconds. Post Everywhere.",
    description:
      "Your raw voice note becomes a 1080x1350 vector LinkedIn carousel and an X thread. Approved in one tap.",
    url: "https://voicespread.com",
    siteName: "VoiceSpread",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "VoiceSpread Autonomous Executive Ghostwriter",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "VoiceSpread — Autonomous Executive Ghostwriter",
    description:
      "Turn 60-second voice notes into 1080x1350 LinkedIn PDF carousels and X threads. Zero corporate slop.",
    images: ["/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "VoiceSpread",
    "applicationCategory": "BusinessApplication",
    "applicationSubCategory": "AI Ghostwriting, Social Media Automation, LinkedIn Carousel Generator",
    "operatingSystem": "Web, Telegram, iOS, Android",
    "description":
      "Autonomous voice-to-LinkedIn & X ghostwriting engine. Turn 60-second Telegram voice notes into 1080x1350 vector PDF carousels and X threads with strict anti-slop quality gates.",
    "url": siteUrl,
    "image": `${siteUrl}/logo.png`,
    "keywords":
      "voice to linkedin, turn voice notes into linkedin posts, ai ghostwriter for founders, linkedin carousel generator pdf, taplio alternative, telegram voice to linkedin, 1080x1350 vector pdf, anti-slop ai",
    "featureList": [
      "60-second Telegram voice memo intake via @Vokvelo_bot",
      "1080x1350 mobile-optimized vector PDF carousel generator",
      "Automated dual-pass anti-slop quality critic (score >= 8.0)",
      "Omnichannel 𝕏 thread generator synced with LinkedIn slides",
      "Official LinkedIn REST API v2 and 𝕏 API v2 1-tap OAuth publishing",
      "Interactive archetype selection: Contrarian, Vulnerable Story, Tactical Playbook"
    ],
    "offers": [
      {
        "@type": "Offer",
        "name": "Starter Tier",
        "price": "49",
        "priceCurrency": "USD",
        "billingDuration": "P1M",
        "availability": "https://schema.org/InStock",
      },
      {
        "@type": "Offer",
        "name": "Founder Pro Tier",
        "price": "149",
        "priceCurrency": "USD",
        "billingDuration": "P1M",
        "availability": "https://schema.org/InStock",
      },
    ],
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.9",
      "ratingCount": "42",
      "bestRating": "5",
      "worstRating": "1",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "VoiceSpread",
    "url": siteUrl,
    "description": "Autonomous voice-to-LinkedIn and 𝕏 ghostwriting engine for technical founders.",
    "potentialAction": {
      "@type": "SearchAction",
      "target": `${siteUrl}/taplio-alternatives`,
      "query-input": "required name=search_term_string"
    }
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "VoiceSpread",
    "url": siteUrl,
    "logo": `${siteUrl}/logo.png`,
    "sameAs": [
      "https://twitter.com/voicespread",
      "https://linkedin.com/company/voicespread",
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "Will the posts sound like generic AI or reveal that I use a tool?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text":
            "Never. VoiceSpread does not invent opinions from scratch. It extracts your exact spoken vocabulary, metrics, and sentence cadence from your Telegram voice memo, then enforces a strict negative-lexicon ban against 140+ AI buzzwords ('delve', 'in today’s fast-paced world', 'unleash', 'testament').",
        },
      },
      {
        "@type": "Question",
        "name": "Is automated publishing safe for my LinkedIn and 𝕏 accounts?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text":
            "Yes. VoiceSpread connects strictly through the official LinkedIn REST API v2 and 𝕏 API v2 OAuth 2.0 with human-in-the-loop approval. We never use fragile browser extensions, session cookie scrapers, or unofficial automation that puts your profile at risk.",
        },
      },
      {
        "@type": "Question",
        "name": "What if I ramble, pause, or change my mind mid-voice note?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text":
            "Speak naturally as if you are explaining an architectural decision to a co-founder. Our acoustic intake strips filler words, self-corrections, and pauses while preserving your core technical arguments and concrete numbers.",
        },
      },
      {
        "@type": "Question",
        "name": "How do the 1080×1350 PDF Carousels avoid text cutoffs?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text":
            "Unlike Canva wrappers or naive HTML-to-image renderers, our deterministic vector layout engine calculates exact character bounding boxes and typographic scale before rendering crisp, infinite-resolution PDFs—guaranteeing zero text overflow and automatic 1:1 logo badge placement.",
        },
      },
      {
        "@type": "Question",
        "name": "Can I edit a post or change the carousel color theme before it goes live?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text":
            "Yes. Every voice note generates an interactive review card in Telegram where you can cycle between Contrarian, Vulnerable Story, and Tactical Playbook archetypes, swap visual themes in one tap, or open the Web Studio for inline text edits.",
        },
      },
      {
        "@type": "Question",
        "name": "How fast can I set this up?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text":
            "Under 60 seconds. Paste your company URL so BrandBrain learns your product positioning, scan the QR code to link @Vokvelo_bot on Telegram, and send your first 30-second voice memo.",
        },
      },
      {
        "@type": "Question",
        "name": "Do I have to use Telegram, or can I record directly in the browser?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text":
            "You can record voice memos or paste rough bullet notes directly inside the VoiceSpread Web Studio from any desktop or mobile browser. We recommend the Telegram bot (@Vokvelo_bot) for 1-tap walking voice notes on the go.",
        },
      },
    ],
  },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <SupabaseAuthHandler />
        {children}
      </body>
    </html>
  );
}
