const SKELETON_CARD_COUNT = 8;

export default function PokemonGridSkeleton({ showHeader = true }) {
  return (
    <div role="status" aria-label="Memuat Pokédex">
      {showHeader && (
        <>
          <div className="skeleton h-4 w-24" />
          <div className="skeleton mt-3 h-8 w-48" />
          <div className="skeleton mt-3 h-4 w-80 max-w-full" />
        </>
      )}
      <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
          <li key={index} className="glass-panel p-4">
            <div className="skeleton aspect-square" />
            <div className="skeleton mt-4 h-5 w-2/3" />
            <div className="mt-2 flex gap-1">
              <div className="skeleton h-5 w-14 rounded-md" />
              <div className="skeleton h-5 w-14 rounded-md" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
