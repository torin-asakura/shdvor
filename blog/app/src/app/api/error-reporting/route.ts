export const dynamic = 'force-dynamic'

export function GET(): Response {
  const dsn = process.env.SENTRY_DSN
  let publicDsn: string | undefined
  try {
    const url = new URL(dsn || '')
    if (url.protocol === 'https:' && url.username && !url.password && !url.search && !url.hash)
      publicDsn = url.href
  } catch {
    publicDsn = undefined
  }
  return Response.json(
    {
      dsn: publicDsn,
      environment: process.env.SENTRY_ENVIRONMENT,
      release: process.env.SENTRY_RELEASE,
      initialScope: { tags: { component: 'blog' } },
    },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}
