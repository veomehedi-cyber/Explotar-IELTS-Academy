import Image from "next/image";
import logo from "@/public/brand/explotar-logo.png";
import logoWhite from "@/public/brand/explotar-logo-white.png";

/**
 * The official Explotar IELTS Academy logo (cap + "Explotar" + "IELTS Academy").
 * Sized by height so it lines up with the header and footer; width follows the logo's
 * own proportions. `variant="light"` is the white-text version for dark backgrounds.
 */
export function BrandLogo({
  className = "h-11 w-auto",
  variant = "default",
  priority = false,
  sizes = "180px",
}: {
  className?: string;
  variant?: "default" | "light";
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <Image
      src={variant === "light" ? logoWhite : logo}
      alt="Explotar IELTS Academy"
      priority={priority}
      sizes={sizes}
      className={className}
    />
  );
}
