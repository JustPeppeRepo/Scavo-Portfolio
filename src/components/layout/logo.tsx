import Image from "next/image";
import logoBlack from "../../../public/logo/logo-black.png";
import logoWhite from "../../../public/logo/logo-white.png";

type LogoProps = {
  className?: string;
};

const sizeClass =
  "h-10 w-auto max-w-[min(58vw,220px)] sm:h-12 lg:h-11";

export function Logo({ className }: LogoProps) {
  const extra = className ?? "";

  return (
    <>
      <Image
        src={logoBlack}
        alt=""
        aria-hidden
        priority
        sizes="220px"
        className={`block dark:hidden ${sizeClass} ${extra}`}
      />
      <Image
        src={logoWhite}
        alt=""
        aria-hidden
        priority
        sizes="220px"
        className={`hidden dark:block ${sizeClass} ${extra}`}
      />
    </>
  );
}
