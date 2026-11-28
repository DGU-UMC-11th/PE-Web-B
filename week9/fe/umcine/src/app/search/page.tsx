import { Footer } from "@/components/layout/footer";
import { SearchPage } from "@/screens/movies/search-page";

export default async function Search({
  searchParams,
}: {
  searchParams: Promise<{ query?: string | string[] }>;
}) {
  const { query } = await searchParams;
  const value = typeof query === "string" ? query : "";

  return (
    <>
      <SearchPage key={value} query={value} />
      {value.trim() && <Footer />}
    </>
  );
}
