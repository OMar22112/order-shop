/** Card-shaped skeletons — the grid keeps its silhouette while data loads. */
export default function ProductsLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="skeleton h-4 w-28" />
      <div className="skeleton mt-3 h-12 w-64" />
      <div className="skeleton mt-4 h-4 w-80 max-w-full" />
      <div className="mt-10 flex gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="skeleton h-9 w-24" />
        ))}
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="border border-burnt/10 bg-paper">
            <div className="skeleton aspect-square" />
            <div className="space-y-2 p-3.5">
              <div className="skeleton h-4 w-3/4" />
              <div className="skeleton h-4 w-1/3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
