import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export type CategoryItem = {
  id: string;
  slug: string;
  name_uz: string;
  name_ru: string;
  name_en: string;
};

export type CourseLevel = "beginner" | "intermediate" | "advanced";

export type CourseCard = {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  level: CourseLevel;
  category: Pick<CategoryItem, "name_uz" | "name_ru" | "name_en"> | null;
  teacher: { full_name: string } | null;
};

export type PlatformStats = {
  courses: number;
  students: number;
  teachers: number;
  lessons: number;
};

export type HomeData = {
  configured: boolean;
  failed: boolean;
  categories: CategoryItem[];
  courses: CourseCard[];
  stats: PlatformStats | null;
};

const empty: HomeData = {
  configured: false,
  failed: false,
  categories: [],
  courses: [],
  stats: null,
};

/** Loads the data for the landing page. Never throws: the page shows empty/error states instead. */
export async function getHomeData(): Promise<HomeData> {
  if (!isSupabaseConfigured()) return empty;

  try {
    const supabase = await createClient();

    const [categoriesRes, coursesRes, statsRes] = await Promise.all([
      supabase
        .from("categories")
        .select("id, slug, name_uz, name_ru, name_en")
        .order("name_en", { ascending: true })
        .limit(12),
      supabase
        .from("courses")
        .select(
          "id, title, description, thumbnail_url, level, category:categories(name_uz, name_ru, name_en), teacher:profiles(full_name)",
        )
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(6),
      supabase.rpc("platform_stats"),
    ]);

    if (categoriesRes.error || coursesRes.error) {
      return { ...empty, configured: true, failed: true };
    }

    return {
      configured: true,
      failed: false,
      categories: (categoriesRes.data ?? []) as CategoryItem[],
      courses: (coursesRes.data ?? []) as unknown as CourseCard[],
      stats: statsRes.error ? null : (statsRes.data as PlatformStats | null),
    };
  } catch {
    return { ...empty, configured: true, failed: true };
  }
}
