/* eslint-disable */

'use client'

import * as Sentry   from '@sentry/nextjs'
import { useEffect } from 'react'
// @ts-expect-error:next-line
import NextError     from 'next/error'
import React         from 'react'

const initializeReporting = async () => {
  if (Sentry.getClient()) return
  const response = await fetch('/api/error-reporting', { cache: 'no-store' })
  if (!response.ok) return
  const config = await response.json()
  if (config.dsn && !Sentry.getClient()) {
    Sentry.init({
      dsn: config.dsn,
      environment: config.environment,
      release: config.release,
      sendDefaultPii: false,
      initialScope: config.initialScope,
      beforeSend(event) {
        delete event.user
        delete event.request
        delete event.breadcrumbs
        delete event.extra
        return event
      },
    })
  }
}

export const ErrorReporting = () => {
  useEffect(() => {
    void initializeReporting().catch(() => undefined)
  }, [])

  return null
}

export const GlobalError = ({ error }: { error: Error & { digest?: string } }) => {
  useEffect(() => {
    let active = true
    const report = async () => {
      await initializeReporting()
      if (active && Sentry.getClient()) Sentry.captureException(error)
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
