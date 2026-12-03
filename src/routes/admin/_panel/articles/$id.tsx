import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { ArticleEditor, SAVED_MESSAGE } from '#/components/admin/ArticleEditor'
import { Notice, Spinner, useLoad } from '#/components/admin/ui'
import { getToken } from '#/lib/auth-client'
import { adminGetArticle } from '#/server/admin/articles'

export const Route = createFileRoute('/admin/_panel/articles/$id')({
  validateSearch: z.object({ saved: z.enum(['draft', 'published']).optional() }),
  component: EditArticle,
})

function EditArticle() {
  const { id } = Route.useParams()
  const { saved } = Route.useSearch()
  const { data, error, loading } = useLoad(
    async () => adminGetArticle({ data: { token: await getToken(), id: Number(id) } }),
    [id],
  )
  if (loading) return <Spinner />
  if (error) return <Notice kind="error">{error}</Notice>
  if (!data) return <Notice kind="error">Article not found.</Notice>
  return (
    <ArticleEditor key={data.id} article={data} notice={saved && SAVED_MESSAGE[saved]} />
  )
}
