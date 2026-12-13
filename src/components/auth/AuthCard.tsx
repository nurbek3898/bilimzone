import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

type Props = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

export function AuthCard({ title, subtitle, children }: Props) {
  return (
    <>
      <Navbar />
      <main className="bg-navy-50 px-5 py-14 sm:py-20">
        <div className="mx-auto w-full max-w-md rounded-2xl bg-white p-7 shadow-sm ring-1 ring-navy-100 sm:p-9">
          <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm text-navy-600">{subtitle}</p>
          <div className="mt-7">{children}</div>
        </div>
      </main>
      <Footer />
    </>
  );
}
