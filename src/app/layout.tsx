import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import FloatingTalk from "@/components/FloatingTalk";
import ScrollToTop from "@/components/ScrollToTop";

const GA_MEASUREMENT_ID = "G-P6BJGQ9688";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.dawntax.com"),
  title: {
    default: "세무회계 새벽",
    template: "%s | 세무회계 새벽",
  },
  description:
    "자금조달계획서, 자금출처 소명, 상속·증여, 사업자 부가세·종합소득세. 세무회계 새벽이 처음부터 끝까지 함께합니다.",
  openGraph: {
    title: "세무회계 새벽",
    description: "자금조달계획서, 자금출처 소명, 상속·증여, 사업자 부가세·종합소득세. 세무회계 새벽이 처음부터 끝까지 함께합니다.",
    type: "website",
    locale: "ko_KR",
    siteName: "세무회계 새벽",
  },
  twitter: {
    card: "summary_large_image",
    title: "세무회계 새벽",
    description: "자금조달계획서, 자금출처 소명, 상속·증여, 사업자 부가세·종합소득세. 세무회계 새벽이 처음부터 끝까지 함께합니다.",
  },
  verification: {
    google: "sSGI8YNGJUTOdLmL7jIc8WkB-654YhwQnRoEI06CqaM",
    other: {
      "naver-site-verification": "b99527fd08c040bee26d33c7f5ab814124bb575c",
    },
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": ["ProfessionalService", "AccountingService"],
  name: "세무회계 새벽",
  alternateName: "Tax Dawn",
  url: "https://www.dawntax.com",
  logo: "https://www.dawntax.com/logo.png",
  image: "https://www.dawntax.com/logo.png",
  description:
    "자금조달계획서, 자금출처 소명, 상속·증여, 사업자 부가세·종합소득세. 세무회계 새벽이 처음부터 끝까지 함께합니다.",
  priceRange: "₩₩",
  address: {
    "@type": "PostalAddress",
    streetAddress: "위례서로 252, 유원플러스송파 610호",
    addressLocality: "송파구",
    addressRegion: "서울특별시",
    addressCountry: "KR",
  },
  areaServed: { "@type": "Country", name: "KR" },
  telephone: ["+82-10-3262-3295", "+82-10-9374-4916"],
  email: "cta.dawn@gmail.com",
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    opens: "09:00",
    closes: "19:00",
  },
  sameAs: [
    "https://blog.naver.com/tax_dawn",
    "https://naver.me/5yP5BKUk",
  ],
  employee: [
    {
      "@type": "Person",
      name: "김근량",
      jobTitle: "대표세무사",
      telephone: "+82-10-3262-3295",
      knowsAbout: ["종합소득세", "부가가치세", "사업자 기장대행"],
    },
    {
      "@type": "Person",
      name: "고유빈",
      jobTitle: "대표세무사",
      telephone: "+82-10-9374-4916",
      knowsAbout: ["상속세", "증여세", "자금조달계획서", "자금출처 소명", "양도세"],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <head>
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <FloatingTalk />
        <ScrollToTop />
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="ga-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
      </body>
    </html>
  );
}
