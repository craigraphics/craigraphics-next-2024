import { describe, expect, it } from 'vitest';
import { blogPostExists, getPost, isValidSlug } from '@/lib/getPost';

describe('slug validation and getPost', () => {
  it('accepts valid blog slugs and rejects traversal or invalid input', () => {
    expect(isValidSlug('event-loop')).toBe(true);
    expect(isValidSlug('package-json-file')).toBe(true);

    expect(isValidSlug('')).toBe(false);
    expect(isValidSlug('../package')).toBe(false);
    expect(isValidSlug('foo/bar')).toBe(false);
    expect(isValidSlug('slug.mdx')).toBe(false);
    expect(isValidSlug('a'.repeat(101))).toBe(false);
  });

  it('detects existing blog posts and rejects nonexistent slugs', () => {
    expect(blogPostExists('event-loop')).toBe(true);
    expect(blogPostExists('nonexistent-post')).toBe(false);
    expect(blogPostExists('../package')).toBe(false);
  });

  it('loads valid posts with raw ISO dates and rejects invalid locales or traversal slugs', async () => {
    const enPost = await getPost('event-loop', 'en');
    expect(enPost).not.toBeNull();
    expect(enPost?.language).toBe('en');
    expect(enPost?.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);

    const esPost = await getPost('event-loop', 'es');
    expect(esPost).not.toBeNull();
    expect(esPost?.language).toBe('es');
    expect(esPost?.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);

    expect(await getPost('event-loop', 'fr')).toBeNull();
    expect(await getPost('../package', 'en')).toBeNull();
  });
});
