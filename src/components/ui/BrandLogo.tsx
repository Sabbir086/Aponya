import Image from "next/image";

export function BrandLogo({
  variant = "full",
  className = "",
  priority = false,
}: {
  variant?: "full" | "icon";
  className?: string;
  priority?: boolean;
}) {
  if (variant === "icon") {
    return (
      <Image
        src="/images/aponya-icon.png"
        alt="আপন্যা — APONYA"
        width={36}
        height={36}
        priority={priority}
        className={`h-9 w-9 object-contain ${className}`}
      />
    );
  }

  return (
    <Image
      src="/images/aponya-logo.png"
      alt="আপন্যা — APONYA"
      width={140}
      height={45}
      priority={priority}
      className={`h-9 w-auto object-contain ${className}`}
    />
  );
}
