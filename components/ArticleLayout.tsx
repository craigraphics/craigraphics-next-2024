import React from 'react';
import FeaturedImage from '@/components/FeaturedImage';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BlogPost } from '@/types/blog';
import { formatDate } from '@/lib/utils';
import { MDXRemote } from 'next-mdx-remote/rsc';
import ClientCodeBlock from '@/components/ClientCodeBlock';
import ShareButton from '@/components/ShareButton';
import LikeButton from '@/components/LikeButton';
import LinkPreview from '@/components/LinkPreview';
import { PredictQuiz, RuntimeMachine, StarvationLab, ThreadProof } from '@/components/event-loop';
import { InterviewStage, MatchStepper, RequirementsSort, RideReplay, Term, WeekOne } from '@/components/design-interview';

interface ArticleLayoutProps {
  post: BlogPost;
}

const components = {
  /* eslint-disable @typescript-eslint/no-explicit-any */
  pre: (props: any) => <div className="my-pre-class">{props.children}</div>,
  /* eslint-disable @typescript-eslint/no-explicit-any */
  code: (props: any) => <ClientCodeBlock {...props} />,
  // Interactive figures, available to any post that wants them.
  RuntimeMachine,
  ThreadProof,
  StarvationLab,
  PredictQuiz,
  InterviewStage,
  RequirementsSort,
  MatchStepper,
  WeekOne,
  RideReplay,
  Term,
  LinkPreview,
};

const ArticleLayout: React.FC<ArticleLayoutProps> = ({ post }) => {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://craigraphics.com';
  const url = post.language === 'en' ? `${baseUrl}/blog/${post.slug}` : `${baseUrl}/${post.language}/blog/${post.slug}`;
  const imageUrl = post.image ? `${baseUrl}${post.image}` : `${baseUrl}/images/profile.png`;
  const excerpt = post.excerpt || (post.content ? post.content.substring(0, 160).replace(/[#*`]/g, '').trim() + '...' : 'Blog post by William Craig');

  // Parse date for structured data (post.date is a raw ISO date string)
  const parsedDate = post.date ? new Date(post.date) : null;
  const publishedDate = parsedDate && !isNaN(parsedDate.getTime()) ? parsedDate.toISOString() : new Date().toISOString();
  const displayDate = parsedDate && !isNaN(parsedDate.getTime()) ? formatDate(post.date, post.language) : post.date;

  const articleStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: excerpt,
    image: imageUrl,
    datePublished: publishedDate,
    inLanguage: post.language,
    author: {
      '@type': 'Person',
      name: post.author,
      url: baseUrl,
      image: `${baseUrl}/images/profile.png`,
    },
    publisher: {
      '@type': 'Person',
      name: 'William Craig',
      url: baseUrl,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    keywords: post.tags?.join(', ') || '',
  };

  return (
    <article className="mt-14 sm:max-w-4xl mx-auto">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleStructuredData) }}
      />
      <header className="relative h-[40vh] sm:h-[50vh] lg:h-[60vh] mb-8">
        <FeaturedImage
          src={post.image}
          darkSrc={post.imageDark}
          alt={`Featured image for blog post: ${post.title}`}
          fill
          className="object-cover rounded-md"
          style={post.imagePosition ? { objectPosition: post.imagePosition } : undefined}
          priority
        />
        <div className="py-8 mx-auto max-w-screen-lg container">
          <div className="text-sm uppercase tracking-wide">{post.category}</div>
        </div>
      </header>
      <div>
        <section className="mx-auto max-w-[45rem] px-4">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <Avatar className="h-12 w-12 mr-4" aria-label={`${post.author}'s profile picture`}>
                <AvatarImage src={post.avatar || '/images/profile.png'} alt={`${post.author}'s avatar`} />
                <AvatarFallback>{post.author}</AvatarFallback>
              </Avatar>
              <div>
                <div className="font-semibold text-accent">{post?.author}</div>
                <div className="text-sm text-secondary">
                  {displayDate} · {post.readTime}
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <LikeButton slug={post.slug} />
              <ShareButton title={post.title} url={url} />
            </div>
          </div>
          <h1 className={`text-4xl font-bold tracking-tight text-primary mt-6 underline-heading ${post.subtitle ? 'mb-4' : 'mb-8'}`}>{post.title}</h1>
          {post.subtitle && (
            <p className="text-xl sm:text-[1.35rem] font-medium leading-snug text-secondary mb-8">
              {post.subtitle}
            </p>
          )}
          <div className="prose dark:prose-invert max-w-none [--tw-prose-body:hsl(var(--prose-body))] [--tw-prose-invert-body:hsl(var(--prose-body))] [--tw-prose-headings:hsl(var(--primary))] [--tw-prose-invert-headings:hsl(var(--primary))] [--tw-prose-bold:hsl(var(--prose-bold))] [--tw-prose-invert-bold:hsl(var(--prose-bold))] prose-headings:font-semibold prose-headings:tracking-[-0.02em] prose-h2:text-[1.5rem] prose-h2:leading-[1.3] prose-h2:mt-9 prose-h2:mb-3 prose-h3:text-[1.25rem] prose-h3:mt-7 prose-h3:mb-2 prose-p:text-[1.0625rem] prose-p:font-[450] prose-p:leading-[1.65] prose-p:my-4 prose-strong:font-semibold prose-a:text-secondary prose-a:underline-offset-4 prose-a:decoration-secondary/50 hover:prose-a:decoration-secondary prose-ul:list-disc prose-ul:my-4 prose-ol:list-decimal prose-ol:my-4 prose-li:text-[1.0625rem] prose-li:font-[450] prose-li:leading-[1.6] prose-li:my-1.5 prose-li:marker:text-muted-foreground prose-pre:bg-transparent prose-pre:p-0 prose-code:text-current mdx-content">
            <MDXRemote source={post.content} components={components} />
          </div>
        </section>
      </div>
      <hr className="mx-auto max-w-[45rem] border-t-1 border-primary border-dashed mt-12 mb-12" />

      {post.tags && post.tags.length > 0 && (
        <section className="mx-auto max-w-[45rem] px-4 mt-0">
          <h2 className="text-xl text-primary font-semibold mb-2 ">Tags</h2>
          <ul className="flex flex-wrap gap-2">
            {post.tags.map((tag, index) => (
              <li key={index} className="text-xs bg-muted px-2 py-1 rounded text-primary">
                {tag}
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
};

export default ArticleLayout;
