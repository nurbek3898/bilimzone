import { getI18n } from "@/lib/i18n/get-i18n";
import { getHomeData } from "@/lib/data";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/home/Hero";
import { Stats } from "@/components/home/Stats";
import { Categories } from "@/components/home/Categories";
import { FeaturedCourses } from "@/components/home/FeaturedCourses";
import { Features } from "@/components/home/Features";
import { TeacherSection } from "@/components/home/TeacherSection";
import { CtaBand } from "@/components/home/CtaBand";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { dict } = await getI18n();
  const data = await getHomeData();

  return (
    <>
      <Navbar />
      {!data.configured && (
        <div role="status" className="bg-amber-100 px-5 py-3 text-center text-sm font-medium text-amber-900">
          {dict.errors.dbNotConfigured}
        </div>
      )}
      {data.failed && (
        <div role="alert" className="bg-red-100 px-5 py-3 text-center text-sm font-medium text-red-900">
          {dict.errors.loadFailed}
        </div>
      )}
      <main>
        <Hero />
        <Stats stats={data.stats} />
        <Categories categories={data.categories} />
        <FeaturedCourses courses={data.courses} />
        <Features />
        <TeacherSection />
        <CtaBand />
      </main>
      <Footer />
    </>
  );
}
