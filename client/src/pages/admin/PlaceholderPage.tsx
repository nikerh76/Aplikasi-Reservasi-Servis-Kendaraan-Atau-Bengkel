import { Hammer } from 'lucide-react'
import { EmptyState, PageHeader } from '@/components/shared'

/** Dipakai sementara untuk halaman yang dikerjakan di tahap berikutnya. */
export function PlaceholderPage({ title, stage }: { title: string; stage: string }) {
  return (
    <>
      <PageHeader title={title} />
      <div className="rounded-card border border-line bg-white">
        <EmptyState icon={Hammer} title="Halaman ini dikerjakan di tahap berikutnya" description={stage} />
      </div>
    </>
  )
}
