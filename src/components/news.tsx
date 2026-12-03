import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { t, timeAgo } from '#/lib/format'
import type { ArticleCard, Lang } from '#/lib/types'

export function StoryImage({
  story,
  className = '',
  eager = false,
}: {
  story: Pick<ArticleCard, 'imageUrl' | 'title' | 'hasVideo'>
  className?: string
  eager?: boolean
}) {
  return (
    <div className={`relative overflow-hidden bg-navy ${className}`}>
      {story.imageUrl ? (
        <img
          src={story.imageUrl}
          alt={story.title}
          loading={eager ? 'eager' : 'lazy'}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-navy to-navy-dark">
          <img src="/brand/logo-tk.png" alt="" className="h-3/5 max-h-28 opacity-80" />
        </div>
      )}
      {story.hasVideo && (
        <span className="absolute bottom-2 left-2 flex h-8 w-8 items-center justify-center rounded-full bg-brand text-white shadow">
          <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
      )}
    </div>
  )
}

function storyLink(story: ArticleCard) {
  return { to: '/$lang/news/$slug', params: { lang: story.lang, slug: story.slug } } as const
}

export function Kicker({ story }: { story: ArticleCard }) {
  if (!story.categoryName) return null
  return (
    <span className="text-xs font-bold uppercase tracking-wide text-brand">
      {story.categoryName}
    </span>
  )
}

export function Meta({ story, light = false }: { story: ArticleCard; light?: boolean }) {
  return (
    <time
      dateTime={story.publishedAt ?? undefined}
      className={`text-xs ${light ? 'text-white/75' : 'text-muted'}`}
    >
      {timeAgo(story.publishedAt, story.lang)}
    </time>
  )
}

export function LeadStory({ story }: { story: ArticleCard }) {
  return (
    <Link {...storyLink(story)} className="group relative block overflow-hidden rounded-lg bg-navy">
      <StoryImage story={story} eager className="aspect-[16/10] w-full" />
      <div className="absolute inset-0 hidden sm:block bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
      <div className="relative p-4 sm:absolute sm:inset-x-0 sm:bottom-0 sm:p-6">
        {story.isBreaking && (
          <span className="mb-2 inline-block rounded bg-brand px-2 py-0.5 text-xs font-bold uppercase text-white">
            {t(story.lang).breaking}
          </span>
        )}
        <h2 className="headline text-2xl text-white group-hover:underline sm:text-3xl lg:text-[2.1rem]">
          {story.title}
        </h2>
        {story.summary && (
          <p className="mt-2 hidden text-base text-white/85 sm:line-clamp-2">{story.summary}</p>
        )}
        <div className="mt-2 flex items-center gap-2">
          {story.categoryName && (
            <span className="text-xs font-bold uppercase text-red-300">{story.categoryName}</span>
          )}
          <Meta story={story} light />
        </div>
      </div>
    </Link>
  )
}

export function GridCard({ story, big = false }: { story: ArticleCard; big?: boolean }) {
  return (
    <Link {...storyLink(story)} className="group block">
      <StoryImage story={story} className="aspect-video w-full rounded-md" />
      <div className="mt-2">
        <Kicker story={story} />
        <h3
          className={`headline line-clamp-3 group-hover:text-brand ${big ? 'text-xl' : 'text-[1.05rem]'}`}
        >
          {story.title}
        </h3>
        {big && story.summary && (
          <p className="mt-1 line-clamp-2 text-sm text-muted">{story.summary}</p>
        )}
        <Meta story={story} />
      </div>
    </Link>
  )
}

export function RowCard({ story }: { story: ArticleCard }) {
  return (
    <Link {...storyLink(story)} className="group flex gap-3">
      <StoryImage story={story} className="aspect-[4/3] w-1/3 max-w-32 shrink-0 self-start rounded" />
      <div className="min-w-0">
        <h3 className="headline line-clamp-3 text-[0.98rem] group-hover:text-brand">
          {story.title}
        </h3>
        <Meta story={story} />
      </div>
    </Link>
  )
}

export function NumberedList({ stories }: { stories: ArticleCard[] }) {
  return (
    <ol className="divide-y divide-line">
      {stories.map((s, i) => (
        <li key={s.id}>
          <Link {...storyLink(s)} className="group flex gap-3 py-3">
            <span className="w-7 shrink-0 text-3xl font-extrabold leading-none text-brand/80">
              {i + 1}
            </span>
            <span className="headline line-clamp-3 text-[0.98rem] group-hover:text-brand">
              {s.title}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  )
}

export function HeadlineList({ stories }: { stories: ArticleCard[] }) {
  return (
    <ul className="divide-y divide-line">
      {stories.map((s) => (
        <li key={s.id}>
          <Link {...storyLink(s)} className="group flex gap-2 py-2.5">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
            <span className="headline text-[0.98rem] font-semibold group-hover:text-brand">
              {s.title}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between border-b-2 border-navy">
      <h2 className="relative -mb-0.5 border-b-2 border-brand pb-1.5 text-xl font-extrabold text-navy">
        {children}
      </h2>
      {action}
    </div>
  )
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-lg bg-white p-4 shadow-sm ${className}`}>{children}</section>
}

export function EmptyState({ lang, message }: { lang: Lang; message?: string }) {
  return (
    <div className="flex flex-col items-center rounded-lg bg-white px-6 py-16 text-center shadow-sm">
      <img src="/brand/logo-round.png" alt="" className="h-24 w-24 rounded-full" />
      <p className="mt-4 max-w-md text-lg text-muted">{message ?? t(lang).noNews}</p>
    </div>
  )
}
