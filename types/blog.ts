export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  content: string;
  language: 'en' | 'es';
  category?: string;
  image?: string | null;
  /** Optional dark-mode cover (featured-image-dark.*). */
  imageDark?: string | null;
  excerpt?: string;
  readTime?: string;
  author: string;
  avatar?: string | null;
  tags?: string[];
}
