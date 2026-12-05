export default function RootLoading() {
  return (
    <div role="status" aria-label="Memuat halaman" className="flex flex-col gap-3">
      <div className="skeleton h-8 w-56" />
      <div className="skeleton h-4 w-96 max-w-full" />
      <div className="skeleton mt-5 h-64 w-full rounded-2xl" />
    </div>
  );
}
