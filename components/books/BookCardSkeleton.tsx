/**
 * Gray animated placeholder that mirrors BookCard's layout while books load.
 */
export default function BookCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[14px] border border-mint-dark bg-white shadow-card">
      <div className="skeleton h-40 w-full" />
      <div className="space-y-2.5 p-4">
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
        <div className="skeleton h-5 w-1/3 rounded" />
        <div className="flex gap-1.5 pt-1">
          <div className="skeleton h-5 w-16 rounded-full" />
          <div className="skeleton h-5 w-14 rounded-full" />
        </div>
      </div>
    </div>
  );
}
