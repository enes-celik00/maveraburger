import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/data/brand";
import { cn } from "@/lib/cn";

export type LogoSize = "sm" | "md" | "header" | "lg" | "footer";

interface LogoProps {
  size?: LogoSize;
  tone?: "red" | "white" | "cream";
  href?: string;
  priority?: boolean;
  /**
   * "transparent" places the organic M mark directly on matching surfaces.
   * "badge" mounts the official red mark inside a cream retro plaque for dark surfaces.
   */
  presentation?: "transparent" | "badge";
  onClick?: () => void;
  className?: string;
}

const SIZE_CLASSES: Record<LogoSize, string> = {
  sm: "h-9 w-auto",
  md: "h-11 w-auto sm:h-12",
  header: "h-[3.125rem] w-auto md:h-[3.5rem]",
  lg: "h-14 w-auto sm:h-16",
  footer: "h-14 w-auto sm:h-16 lg:h-24",
};

/**
 * Official Mavera logo component rendering the optimized SVG mark derived from
 * public/images/mavera-new-logo.webp.jpeg (red on cream/light surfaces, white or cream on red surfaces).
 */
export function Logo({
  size = "md",
  tone = "red",
  href = "/",
  priority = false,
  presentation = "transparent",
  onClick,
  className,
}: LogoProps) {
  const src =
    tone === "white"
      ? "/images/mavera-logo-white.svg"
      : tone === "cream"
        ? "/images/mavera-logo-cream.svg"
        : "/images/mavera-logo-red.svg";

  const image = (
    <Image
      src={src}
      alt={`${BRAND.name} logosu`}
      width={1080}
      height={796}
      unoptimized
      preload={priority}
      loading={priority ? undefined : size === "footer" ? "lazy" : "eager"}
      className={cn("object-contain", SIZE_CLASSES[size], className)}
    />
  );

  const content =
    presentation === "badge" ? (
      <span className="inline-flex items-center rounded-xl border border-mavera-mustard/50 bg-mavera-cream px-4 py-2.5 shadow-sm">
        {image}
      </span>
    ) : (
      image
    );

  if (!href) {
    return content;
  }

  return (
    <Link
      href={href}
      prefetch={href === "/" ? false : undefined}
      onClick={onClick}
      aria-label={`${BRAND.name} — Ana Sayfa`}
      className="inline-flex shrink-0 items-center transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mavera-mustard"
    >
      {content}
    </Link>
  );
}
