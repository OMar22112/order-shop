import { prisma } from "@/lib/db";
import Hero from "@/components/home/Hero";
import Story from "@/components/home/Story";
import Categories from "@/components/home/Categories";
import Process from "@/components/home/Process";
import Gallery from "@/components/home/Gallery";
import Marquee from "@/components/home/Marquee";
import CustomOrderForm from "@/components/home/CustomOrderForm";

export const revalidate = 300;

export default async function HomePage() {
  const categories = await prisma.category.findMany({ orderBy: { sort: "asc" } });

  return (
    <>
      <Hero />
      <Story />
      <Categories
        categories={categories.map((c) => ({
          slug: c.slug,
          nameAr: c.nameAr,
          nameEn: c.nameEn,
          image: c.image,
        }))}
      />
      <Process />
      <Gallery />
      <Marquee />
      <CustomOrderForm />
    </>
  );
}
