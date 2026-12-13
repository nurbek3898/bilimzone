import Link from "next/link";
import { getI18n } from "@/lib/i18n/get-i18n";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default async function NotFound() {
  const { dict } = await getI18n();

  return (
    <>
      <Navbar />
      <main className="grid min-h-[60vh] place-items-center bg-white px-5 py-20">
        <div className="max-w-md text-center">
          <p className="text-7xl font-extrabold text-brand-500">404</p>
          <h1 className="mt-4 text-2xl font-extrabold">{dict.notFound.title}</h1>
          <p className="mt-2 text-navy-600">{dict.notFound.text}</p>
          <Link href="/" className="btn-primary mt-8">
            {dict.notFound.button}
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
