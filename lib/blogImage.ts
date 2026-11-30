import fs from 'fs';
import path from 'path';

const IMAGE_FORMATS = ['webp', 'jpg', 'jpeg', 'png'];

/** Public URL of `public/images/blog/<slug>/<name>.<format>`, trying formats in order, or null. */
export function findBlogImage(slug: string, name: string): string | null {
  for (const format of IMAGE_FORMATS) {
    if (fs.existsSync(path.join(process.cwd(), 'public', 'images', 'blog', slug, `${name}.${format}`))) {
      return `/images/blog/${slug}/${name}.${format}`;
    }
  }
  return null;
}
