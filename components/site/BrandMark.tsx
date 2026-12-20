// Next also serializes the not-found header into normal routes. Keep both
// headers independent of a separate image fetch for the default mark.
export function BrandMark({ src, size }: { src: string; size: number }) {
  if (src !== "/brand/logo.svg") {
    return <img src={src} alt="" width={size} height={size} />;
  }
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64">
      <path fill="currentColor" d="M8 10h48L44 22H20v18H8zm0 36h28l12-12h8v12L44 58H8z" />
    </svg>
  );
}
