export function InstagramCategoryLabel({
  lines,
}: {
  lines: readonly [string, string];
}) {
  return (
    <span className="block max-w-[4.5rem] text-center leading-[1.15]">
      {lines[0]}
      <br />
      {lines[1]}
    </span>
  );
}
