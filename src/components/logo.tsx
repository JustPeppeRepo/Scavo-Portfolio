type LogoProps = {
  className?: string;
};

export function Logo({ className }: LogoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- SVG switches via prefers-color-scheme inside the file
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
