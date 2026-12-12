/* eslint-disable */

'use client'

import * as Sentry   from '@sentry/nextjs'
import { useEffect } from 'react'
// @ts-expect-error:next-line
import NextError     from 'next/error'
import React         from 'react'

interface ReportingProps {
  component: 'site' | 'blog'
  dsn?: string
  environment?: string
  release?: string
}

export const ErrorReporting = ({ component, dsn, environment, release }: ReportingProps) => {
  useEffect(() => {
    if (!dsn || Sentry.getClient()) return

    Sentry.init({
      dsn,
      environment,
      release,
      sendDefaultPii: false,
      initialScope: { tags: { component } },
      beforeSend(event) {
        delete event.user
        delete event.request
        delete event.breadcrumbs
        delete event.extra
        return event
      },
    })
  }, [component, dsn, environment, release])

  return null
}

export const GlobalError = ({ error }: { error: Error & { digest?: string } }) => {
  useEffect(() => {
    let active = true
    const report = async () => {
      if (!Sentry.getClient()) {
        const response = await fetch('/api/error-reporting', { cache: 'no-store' })
        if (!response.ok) return
        const config = await response.json()
        if (!config.dsn || !active) return
        Sentry.init({
          ...config,
          sendDefaultPii: false,
          beforeSend(event) {
            delete event.user
            delete event.request
            delete event.breadcrumbs
            delete event.extra
            return event
          },
        })
      }
      if (active) Sentry.captureException(error)
    }
    void report().catch(() => undefined)
    return () => {
      active = false
    }
  }, [error])

  return (
    <html>
      <body>
        <NextError statusCode={0} />
      </body>
    </html>
  )
}
