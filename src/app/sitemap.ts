import type { MetadataRoute } from "next";
import { getPublishedCases, publishTime } from "@/lib/cases";

// 예약 공개 글이 공개 날짜에 맞춰 들어오도록 1시간마다 다시 만든다
export const revalidate = 3600;

const BASE_URL = "https://www.dawntax.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const pages: Array<{
    path: string;
    changeFrequency: "daily" | "weekly" | "monthly" | "yearly";
    priority: number;
  }> = [
    { path: "", changeFrequency: "weekly", priority: 1.0 },
    { path: "/about", changeFrequency: "weekly", priority: 0.9 },
    { path: "/contact", changeFrequency: "monthly", priority: 0.9 },
    { path: "/calculator/fund-plan", changeFrequency: "monthly", priority: 0.9 },
    { path: "/cases", changeFrequency: "daily", priority: 0.8 },
    { path: "/blog", changeFrequency: "daily", priority: 0.8 },
    { path: "/resources", changeFrequency: "weekly", priority: 0.8 },
    { path: "/vat", changeFrequency: "weekly", priority: 0.8 },
    { path: "/income-tax", changeFrequency: "weekly", priority: 0.7 },
    { path: "/loan-agreement", changeFrequency: "monthly", priority: 0.6 },
    { path: "/calculator/fund-plan/notice", changeFrequency: "monthly", priority: 0.6 },
    { path: "/calculator/inherit-gift", changeFrequency: "monthly", priority: 0.5 },
    { path: "/calculator/annuity-gift", changeFrequency: "monthly", priority: 0.5 },
    { path: "/calculator/income-tax", changeFrequency: "weekly", priority: 0.5 },
    { path: "/calculator/vat", changeFrequency: "monthly", priority: 0.5 },
    { path: "/calculator/acquisition-tax", changeFrequency: "monthly", priority: 0.5 },
    { path: "/calculator/holding-tax", changeFrequency: "weekly", priority: 0.5 },
    { path: "/calculator/vehicle", changeFrequency: "monthly", priority: 0.5 },
    { path: "/calculator/insurance", changeFrequency: "monthly", priority: 0.5 },
    { path: "/updates", changeFrequency: "weekly", priority: 0.4 },
  ];

  const casePages: MetadataRoute.Sitemap = getPublishedCases().map((post) => ({
    url: `${BASE_URL}/cases/${post.slug}`,
    lastModified: publishTime(post),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [
    ...pages.map((p) => ({
      url: `${BASE_URL}${p.path}`,
      lastModified: now,
      changeFrequency: p.changeFrequency,
      priority: p.priority,
    })),
    ...casePages,
  ];
}
