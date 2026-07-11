import Image, { type ImageProps } from "next/image";

export type SafeImageProps = ImageProps;

/**
 * Wrapper su next/image con unoptimized=true.
 * Le immagini sono già compresse lato server (sharp → R2/MinIO):
 * evita la ri-ottimizzazione Vercel Image Optimization.
 */
export function SafeImage({ unoptimized: _ignored, ...props }: SafeImageProps) {
  return <Image {...props} unoptimized />;
}
