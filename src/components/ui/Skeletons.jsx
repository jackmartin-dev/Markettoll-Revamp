const Bone = ({ className }) => <span className={`shimmer block rounded-full ${className}`} />;

const ProductSkeleton = () => (
  <div className="rounded-2xl bg-white p-2 ring-1 ring-line">
    <span className="shimmer block aspect-square rounded-xl" />
    <div className="space-y-2.5 px-2.5 pb-2 pt-3">
      <Bone className="h-4 w-11/12" />
      <Bone className="h-4 w-2/3" />
      <Bone className="h-3 w-1/2" />
      <div className="flex items-center justify-between pt-2">
        <span className="flex items-center gap-2">
          <Bone className="h-6 w-6" />
          <Bone className="h-3 w-16" />
        </span>
        <Bone className="h-3 w-12" />
      </div>
    </div>
  </div>
);

const JobSkeleton = () => (
  <div className="surface space-y-4 p-6">
    <Bone className="h-6 w-28" />
    <Bone className="h-6 w-3/4" />
    <Bone className="h-4 w-1/2" />
    <span className="shimmer block h-16 rounded-2xl" />
    <Bone className="ml-auto h-10 w-32" />
  </div>
);

/** Renders placeholders as direct grid children. */
export const SkeletonCards = ({ count = 8, type = "product" }) => {
  const Card = type === "job" ? JobSkeleton : ProductSkeleton;
  return Array.from({ length: count }, (_, i) => <Card key={i} />);
};

export const SkeletonGrid = ({ count, type, className }) => (
  <div className={className} role="status" aria-label="Loading">
    <SkeletonCards count={count} type={type} />
  </div>
);

export const DetailSkeleton = () => (
  <div className="grid items-start gap-10 lg:grid-cols-[1.2fr_1fr]" role="status" aria-label="Loading">
    <div className="flex gap-3">
      <div className="hidden w-20 space-y-3 sm:block">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="shimmer block aspect-square rounded-lg" />
        ))}
      </div>
      <span className="shimmer block h-[520px] flex-1 rounded-3xl" />
    </div>
    <div className="space-y-5">
      <Bone className="h-8 w-5/6" />
      <Bone className="h-4 w-1/3" />
      <Bone className="h-12 w-40" />
      <span className="shimmer block h-28 rounded-lg" />
      <span className="shimmer block h-14 rounded-lg" />
    </div>
  </div>
);

/** Stacked rows: orders, cart items, pickers. */
export const RowSkeletons = ({ count = 3, className = "" }) => (
  <div className={`w-full space-y-4 ${className}`} role="status" aria-label="Loading">
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className="flex items-center gap-4 rounded-3xl border border-line bg-white p-4">
        <span className="shimmer block h-20 w-20 shrink-0 rounded-2xl" />
        <div className="flex-1 space-y-3">
          <Bone className="h-4 w-1/2" />
          <Bone className="h-3 w-1/3" />
        </div>
        <Bone className="h-10 w-28" />
      </div>
    ))}
  </div>
);

export const TileSkeletons = ({ count = 6, className = "" }) => (
  <div className={`grid w-full grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 ${className}`} role="status" aria-label="Loading">
    {Array.from({ length: count }, (_, i) => (
      <span key={i} className="shimmer block aspect-[4/3] rounded-3xl" />
    ))}
  </div>
);

export const FormSkeleton = ({ fields = 5 }) => (
  <div className="surface mx-auto my-8 w-full max-w-3xl space-y-6 p-8" role="status" aria-label="Loading">
    <Bone className="h-7 w-56" />
    {Array.from({ length: fields }, (_, i) => (
      <div key={i} className="space-y-2">
        <Bone className="h-3 w-24" />
        <Bone className="h-12 w-full" />
      </div>
    ))}
  </div>
);
