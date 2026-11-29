import Image from "next/image";
import { cn } from "../../utils/cn";

interface MovieImageProps {
  src: string | null;
  alt: string;
  // 화면에서 차지하는 너비. next/image가 이 값에 맞는 크기의 이미지를 골라요.
  sizes: string;
  className?: string;
}

// URL이 없으면 이미지를 그리지 않고 같은 영역에 "이미지 없음"을 표시.
// className은 바깥 영역(크기·모서리)에 적용하고, 이미지는 fill로 그 영역을 채워요.
export function MovieImage({ src, alt, sizes, className }: MovieImageProps) {
  if (!src) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-line text-xs text-ink-tertiary",
          className,
        )}
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
      >
        이미지 없음
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <Image
        className="object-cover"
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        aria-hidden={alt ? undefined : true}
      />
    </div>
  );
}
