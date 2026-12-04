import type { Metadata } from "next";
import AboutClient from "./AboutClient";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Über uns" };

export default async function AboutPage() {
  let cmsImages: { key: string; url: string; alt: string; label: string }[] = [];
  try {
    cmsImages = await prisma.websiteImage.findMany({
      where: { page: "about" }
    });
  } catch (err) {
    console.error("Failed to fetch database items for About page:", err);
  }

  const cmsImageMap = cmsImages.reduce((acc, img) => {
    acc[img.key] = img;
    return acc;
  }, {} as Record<string, typeof cmsImages[0]>);

  return <AboutClient cmsImageMap={cmsImageMap} />;
}
