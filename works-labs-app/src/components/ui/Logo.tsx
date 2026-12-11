import Image from "next/image";

type LogoProps = {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
};

const sizes = { sm: 24, md: 32, lg: 48 };
const textSizes = { sm: "text-sm", md: "text-lg", lg: "text-2xl" };

/**
 * Logo component — replace /public/logo.png with your actual logo file.
 * Until then, shows a styled text fallback.
 */
export default function Logo({ size = "md", showText = true }: LogoProps) {
  const px = sizes[size];

  return (
    <div className="flex items-center gap-2.5">
      {/* Logo image — replace logo.png when ready */}
      <div
        className="rounded-lg bg-brand flex items-center justify-center shrink-0 shadow-glow-sm"
        style={{ width: px, height: px }}
      >
        {/* TODO: replace with <Image src="/logo.png" ... /> when logo is ready */}
        <span className="text-white font-black" style={{ fontSize: px * 0.45 }}>W</span>
      </div>

      {showText && (
        <span className={`font-black text-white tracking-tight ${textSizes[size]}`}>
          WTS X <span className="text-brand">GUSTAVO</span>
        </span>
      )}
    </div>
  );
}
