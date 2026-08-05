type LogoProps = {
  className?: string;
};

export function Logo({ className }: LogoProps) {
  // Native <img>: logo.svg switches light/dark via CSS prefers-color-scheme;
  // next/image would bake a single variant. Decorative — brand name is on the link.
  return (
    // eslint-disable-next-line @next/next/no-img-element -- SVG theme via prefers-color-scheme
    <img
      src="/logo.svg"
      alt=""
      aria-hidden
      width={1024}
      height={682}
      className={`block h-12 w-auto max-w-none sm:h-16 lg:h-12 ${className ?? ""}`}
    />
  );
}
