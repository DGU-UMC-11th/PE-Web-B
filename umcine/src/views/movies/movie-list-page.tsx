import Pagination from "../../components/movies/pagination";

export default function MovieListPage({ page }: { page: number }) {
    return (
        <main className="mx-auto w-full max-w-[1170px] flex-1 py-8">
            <Pagination page={page} />
        </main>
    );
}
