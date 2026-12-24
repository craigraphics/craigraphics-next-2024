export interface BlogPost {
  slug: string;
  title: string;
  subtitle?: string;
  date: string;
  content: string;
  language: 'en' | 'es';
  category?: string;
  image?: string | null;
  /** Optional dark-mode cover (featured-image-dark.*). */
  imageDark?: string | null;
  /** Optional CSS object-position for cover image cropping (e.g. "90% center"). */
  imagePosition?: string;
  excerpt?: string;
  readTime?: string;
  author: string;
  avatar?: string | null;
  tags?: string[];
}
