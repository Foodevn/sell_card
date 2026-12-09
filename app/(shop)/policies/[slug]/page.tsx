import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { formatDate } from '@/lib/format'
import { getPolicy, POLICIES } from '@/lib/policies'
import { cn } from '@/lib/cn'

export function generateStaticParams() {
  return POLICIES.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({
  params,
}: PageProps<'/policies/[slug]'>): Promise<Metadata> {
  const policy = getPolicy((await params).slug)
  return { title: policy?.title ?? 'Chính sách' }
}

export default function PolicyPage({ params }: PageProps<'/policies/[slug]'>) {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-5xl animate-pulse bg-paper" />}>
      <Policy params={params} />
    </Suspense>
  )
}

async function Policy({ params }: Pick<PageProps<'/policies/[slug]'>, 'params'>) {
  const { slug } = await params
  const policy = getPolicy(slug)
  if (!policy) notFound()
  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 md:grid-cols-[200px_minmax(0,1fr)]">
      <nav aria-label="Chính sách" className="flex gap-1 overflow-x-auto no-scrollbar md:flex-col">
        {POLICIES.map((p) => (
          <Link
            key={p.slug}
            href={`/policies/${p.slug}`}
            className={cn(
              'shrink-0 border px-3 py-2 text-sm',
              p.slug === slug
                ? 'border-ink bg-ink text-white'
                : 'border-transparent hover:border-ink',
            )}
          >
            {p.title.replace(/^Chính sách |^Hướng dẫn /, '')}
          </Link>
        ))}
      </nav>
      <article className="border border-ink bg-white p-6 md:p-8">
        <p className="font-mono text-[11px] uppercase text-muted">
          Cập nhật {formatDate(policy.updated)}
        </p>
        <h1 className="mt-1 text-2xl font-bold">{policy.title}</h1>
        {policy.sections.map((s) => (
          <section key={s.heading} className="mt-6">
            <h2 className="border-b border-grid pb-1 font-semibold">{s.heading}</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] leading-relaxed">
              {s.body.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        ))}
      </article>
    </div>
  )
}
