import Image from "next/image";
import { cn } from "../../utils/cn";

interface MoviePosterProps {
  src: string | null;
  alt: string;
  className?: string;
  priority?: boolean;
}

// 이미지 URL이 없으면 null이나 빈 문자열을 넣지 않고 같은 크기의 회색 영역을 보여 줘요.
// 9주차: <img> 대신 next/image로 바꿔서 크기에 맞게 줄이고 lazy loading을 기본으로 써요.
export function MoviePoster({ src, alt, className, priority }: MoviePosterProps) {
  if (!src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn("grid place-items-center bg-gray-200 text-xs text-gray-500", className)}
      >
        이미지 없음
      </div>
    );
  }

  return (
    <Image
      className={cn("object-cover", className)}
      src={src}
      alt={alt}
      width={500}
      height={750}
      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 200px"
      priority={priority}
    />
  );
}
