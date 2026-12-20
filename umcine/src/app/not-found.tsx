// TanStack Router의 notFoundComponent를 대신해요. 없는 주소로 들어오면 이 화면을 보여줘요.
export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-[1360px] px-4 py-20 sm:px-6 lg:px-10">
      페이지를 찾을 수 없어요.
    </div>
  );
}
