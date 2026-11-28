"use client"
// One blog card, shared by the homepage Blog section and /explore.
// Image, category, title, then date and reading time. The title link is
// stretched over the whole card, so the full card is one click target.
import Link from 'next/link';

export default function PostCard({ post }) {
  const href = `/blog/${post.slug}`;
  const image = post.cardImage || post.image;

  return (
    <article className="group relative flex flex-col">
      <div className="aspect-[16/9] overflow-hidden rounded-xl bg-primary/10">
        {image ? (
          <img
            src={image}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center font-eyebrow text-xs uppercase tracking-[0.25em] text-primary">
            {post.category}
          </span>
        )}
      </div>

      <p className="mt-4 text-sm font-medium text-accent">{post.category}</p>

      <h3 className="mt-1.5 text-xl font-semibold leading-snug tracking-tight text-dark dark:text-white">
        <Link
          href={href}
          className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_1px] focus:outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-primary focus-visible:after:ring-offset-4 dark:focus-visible:after:ring-secondary dark:focus-visible:after:ring-offset-darkTheme"
        >
          {post.heading}
        </Link>
      </h3>

      <p className="mt-2.5 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
        <time dateTime={post.isoDate}>{post.date}</time>
        <span aria-hidden="true">·</span>
        <span>{post.readingMinutes} min read</span>
      </p>
    </article>
  );
}
