import Link from 'next/link';
import { BlogPost } from '@/types/blog';
import Layout from '@/components/layout/Layout';
import FeaturedImage from '@/components/FeaturedImage';
import { formatDate } from '@/lib/utils';

interface BlogListProps {
  posts: BlogPost[];
  locale: string;
  t: (key: string) => string;
}

export default function BlogList({ posts, locale, t }: BlogListProps) {
  if (posts.length === 0) {
    return (
      <Layout>
        <div className="pt-14 mt-12 sm:max-w-4xl mx-auto">
          <p>{t('noPosts')}</p>
        </div>
      </Layout>
    );
  }

  const featuredPost = posts[0];
  const otherPosts = posts.slice(1);
  const postHref = (slug: string) => (locale === 'en' ? `/blog/${slug}` : `/${locale}/blog/${slug}`);
  const safeLocale = locale === 'es' ? 'es' : 'en';

  return (
    <Layout>
      <div className="pt-14 mt-12 sm:max-w-4xl mx-auto">
        <h1 className="text-3xl font-extrabold text-primary sm:text-3xl underline-heading mb-4">{t('title')}</h1>
        <p className="text-secondary text-lg font-medium mb-4">{t('description')}</p>

        {featuredPost && (
          <article className="my-12 grid md:grid-cols-2 gap-8 items-center rounded-md pl-7 border border-muted shadow-md shadow-black/20 dark:shadow-black/80 p-7 md:p-0 md:pl-7">
            <header>
              <Link href={postHref(featuredPost.slug)}>
                <h2 className="text-4xl text-primary font-bold mb-4 ">{featuredPost.title}</h2>
              </Link>

              <p className="text-gray-600 dark:text-gray-300 mb-4">{featuredPost.excerpt}</p>
              <Link
                href={postHref(featuredPost.slug)}
                className="underline text-secondary hover:no-underline hover:text-primary"
              >
                {t('readMore')}
              </Link>
            </header>
            <Link href={postHref(featuredPost.slug)}>
              <figure className="relative h-64 md:h-96">
                <FeaturedImage
                  src={featuredPost.image}
                  darkSrc={featuredPost.imageDark}
                  alt={`Featured image for blog post: ${featuredPost.title}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="rounded-r-md object-cover"
                  style={featuredPost.imagePosition ? { objectPosition: featuredPost.imagePosition } : undefined}
                  priority
                />
              </figure>
            </Link>
          </article>
        )}

        <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 mb-12">
          {otherPosts.map(post => (
            <article
              key={post.slug}
              className=" border border-muted shadow-md shadow-black/20 dark:shadow-black/80 rounded-lg overflow-hidden hover:shadow-md transition-shadow duration-300"
            >
              <Link href={postHref(post.slug)} className="group">
                <figure className="relative h-48">
                  <FeaturedImage
                    src={post.image}
                    darkSrc={post.imageDark}
                    alt={`Featured image for blog post: ${post.title}`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                    style={post.imagePosition ? { objectPosition: post.imagePosition } : undefined}
                    loading="lazy"
                  />
                </figure>
                <div className="p-4">
                  <header>
                    <h3 className="text-xl font-semibold mb-2 text-primary group-hover:text-secondary transition-colors duration-300">
                      {post.title}
                    </h3>
                    <time className="text-sm text-muted-foreground mb-2" dateTime={post.date}>
                      {formatDate(post.date, safeLocale)}
                    </time>
                  </header>
                  <p className="text-gray-700 dark:text-gray-200 line-clamp-2">{post.excerpt}</p>
                </div>
              </Link>
            </article>
          ))}
        </section>
      </div>
    </Layout>
  );
}
