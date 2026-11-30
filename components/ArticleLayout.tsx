import React from 'react';
import FeaturedImage from '@/components/FeaturedImage';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BlogPost } from '@/types/blog';
import { formatDate } from '@/lib/utils';
import { MDXRemote } from 'next-mdx-remote/rsc';
import ClientCodeBlock from '@/components/ClientCodeBlock';
import ShareButton from '@/components/ShareButton';
import LikeButton from '@/components/LikeButton';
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
          priority
        />
        <div className="py-8 mx-auto max-w-screen-lg container">
          <div className="text-sm uppercase tracking-wide">{post.category}</div>
        </div>
      </header>
      <div>
        <section className="container mx-auto max-w-screen-lg px-4">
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
          <h1 className="text-4xl font-bold text-primary mb-12 mt-6 underline-heading">{post.title}</h1>
          <div className="prose dark:prose-invert max-w-none prose-headings:font-bold prose-headings:text-foreground prose-headings:mb-2 prose-p:text-foreground prose-a:text-secondary prose-ul:list-disc prose-ol:list-decimal prose-li:m-0 prose-pre:bg-transparent prose-pre:p-0 prose-code:text-current mdx-content">
            <MDXRemote source={post.content} components={components} />
          </div>
        </section>
      </div>
      <hr className="border-t-1 border-primary border-dashed mt-14 mb-14" />

      {post.tags && post.tags.length > 0 && (
        <section className="container mx-auto max-w-screen-lg px-4 mt-0">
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
