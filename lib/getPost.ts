import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { BlogPost } from '@/types/blog';

const VALID_LOCALES = ['en', 'es'] as const;
const SLUG_REGEX = /^[a-z0-9-]+$/i;
const MAX_SLUG_LENGTH = 100;

export function isValidSlug(slug: string): boolean {
  return typeof slug === 'string' && slug.length > 0 && slug.length <= MAX_SLUG_LENGTH && SLUG_REGEX.test(slug);
}

function resolvePostPath(slug: string, locale: (typeof VALID_LOCALES)[number]): string | null {
  if (!isValidSlug(slug)) {
    return null;
  }
  const postsDir = path.resolve(process.cwd(), 'content', 'blog');
  const fullPath = path.join(process.cwd(), 'content', 'blog', `${slug}.${locale}.mdx`);
  if (!path.resolve(fullPath).startsWith(postsDir + path.sep)) {
    return null;
  }
  return fullPath;
}

export function blogPostExists(slug: string): boolean {
  if (!isValidSlug(slug)) {
    return false;
  }
  return VALID_LOCALES.some(locale => {
    const fullPath = resolvePostPath(slug, locale);
    return fullPath !== null && fs.existsSync(fullPath);
  });
}

export async function getPost(slug: string, locale: string): Promise<BlogPost | null> {
  if (!VALID_LOCALES.includes(locale as (typeof VALID_LOCALES)[number])) {
    return null;
  }

  const validLocale = locale as (typeof VALID_LOCALES)[number];
  const fullPath = resolvePostPath(slug, validLocale);

  if (!fullPath || !fs.existsSync(fullPath)) {
    return null;
  }

  const imageFormats = ['webp', 'jpg', 'jpeg', 'png'];
  let imagePath = null;
  let avatar = null;

  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const { data, content } = matter(fileContents) as {
    data: { title: string; date: string; readTime: string; author: string; tags: string[]; excerpt?: string };
    content: string;
  };

  for (const format of imageFormats) {
    if (!imagePath) {
      const potentialPathForFeatured = path.join(process.cwd(), 'public', 'images', 'blog', slug, `featured-image.${format}`);
      if (fs.existsSync(potentialPathForFeatured)) {
        imagePath = `/images/blog/${slug}/featured-image.${format}`;
      }
    }

    if (!avatar) {
      const potentialPathForAvatar = path.join(process.cwd(), 'public', 'images', 'blog', slug, `profile.${format}`);
      if (fs.existsSync(potentialPathForAvatar)) {
        avatar = `/images/blog/${slug}/profile.${format}`;
      }
    }

    if (imagePath && avatar) {
      break;
    }
  }

  return {
    slug,
    title: data.title,
    date: data.date,
    excerpt: data.excerpt,
    content,
    image: imagePath,
    avatar: avatar ?? '/images/profile.png', // posts without their own profile photo use the site one
    readTime: data.readTime,
    author: data.author,
    tags: data.tags,
    language: validLocale,
  };
}
