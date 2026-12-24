import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { BlogPost } from '@/types/blog';
import { findBlogImage } from '@/lib/blogImage';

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
    if (fullPath === null || !fs.existsSync(fullPath)) {
      return false;
    }
    const { data } = matter(fs.readFileSync(fullPath, 'utf8')) as { data: { published?: boolean } };
    return data.published !== false;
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

  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const { data, content } = matter(fileContents) as {
    data: { title: string; subtitle?: string; date: string; readTime: string; author: string; tags: string[]; excerpt?: string; published?: boolean; imagePosition?: string };
    content: string;
  };

  // Unpublished posts stay in the repo but are hidden everywhere: direct URLs 404.
  // SHOW_DRAFTS=1 opens them by direct URL for previewing; they still never appear in lists or the sitemap.
  if (data.published === false && process.env.SHOW_DRAFTS !== '1') {
    return null;
  }

  const avatar = findBlogImage(slug, 'profile');

  return {
    slug,
    title: data.title,
    subtitle: data.subtitle,
    date: data.date,
    excerpt: data.excerpt,
    content,
    image: findBlogImage(slug, 'featured-image'),
    imageDark: findBlogImage(slug, 'featured-image-dark'),
    imagePosition: data.imagePosition,
    avatar: avatar ?? '/images/profile.png', // posts without their own profile photo use the site one
    readTime: data.readTime,
    author: data.author,
    tags: data.tags,
    language: validLocale,
  };
}
