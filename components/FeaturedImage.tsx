import Image, { ImageProps } from 'next/image';
import { cn } from '@/lib/utils';

type Props = Omit<ImageProps, 'src'> & { src?: string | null; darkSrc?: string | null };

/** A post cover. With `darkSrc`, the theme class on <html> picks which one shows. */
export default function FeaturedImage({ src, darkSrc, alt, className, ...props }: Props) {
  const light = src || '/images/placeholder-image.jpg';
  if (!darkSrc) return <Image src={light} alt={alt} className={className} {...props} />;
  return (
    <>
      <Image src={light} alt={alt} className={cn(className, 'dark:hidden')} {...props} />
      <Image src={darkSrc} alt={alt} className={cn(className, 'hidden dark:block')} {...props} />
    </>
  );
}
