import * as Sentry                   from '@sentry/node'
import { OnModuleInit }              from '@nestjs/common'
import { Injectable }                from '@nestjs/common'
import { Cron }                      from '@nestjs/schedule'

import { Update2gisPricesUseCase }   from '@prices/prices-application-module'
import { UpdateYandexPricesUseCase } from '@prices/prices-application-module'

import { UPDATE_PRICES_CRON }        from '../constants/index.js'

@Injectable()
export class PricesProcessor implements OnModuleInit {
  constructor(
    private readonly update2gisPricesUseCase: Update2gisPricesUseCase,
    private readonly updateYandexPricesUseCase: UpdateYandexPricesUseCase
  ) {}

  @Cron(UPDATE_PRICES_CRON)
  private async updatePricesData(): Promise<void> {
    let feed = '2gis'
    try {
      await this.update2gisPricesUseCase.execute()
      feed = 'yandex'
      await this.updateYandexPricesUseCase.execute()
    } catch (error) {
      if (process.env.SENTRY_DSN) {
        Sentry.captureMessage('Price feed update failed', {
          level: 'error',
          tags: { component: 'prices', feed },
          fingerprint: ['prices', feed],
        })
        await Sentry.flush(2000).catch(() => false)
      }
      throw error
    }
  }

  async onModuleInit(): Promise<void> {
    if (process.env.SENTRY_DSN) {
      Sentry.init({
        dsn: process.env.SENTRY_DSN,
        environment: process.env.SENTRY_ENVIRONMENT,
        release: process.env.SENTRY_RELEASE,
        defaultIntegrations: false,
        sendDefaultPii: false,
      })
    }
    await this.updatePricesData()
  }
}
