import type { RetryOptions } from './types';
import { Modal } from '@slt/base-ui';
export class RetryManager {
  static async retryImport<T>(
    importFn: () => Promise<T>,
    options: RetryOptions,
  ): Promise<T> {
    let attempt = 0;
    const maxAttempts = options.maxRetries ?? 3;
    const delay = options.retryDelay ?? 1000;

    const execute = async (): Promise<T> => {
      try {
        return await importFn();
      } catch (error: any) {
        if (attempt < maxAttempts) {
          attempt++;
          options.onRetry?.(attempt);
          await new Promise((resolve) => setTimeout(resolve, delay * attempt));
          return execute();
        }
        if (
          error?.message?.includes(
            'Failed to fetch dynamically imported module',
          )
        ) {
          Modal.confirm({
            title: '发现新版本',
            content: '即将刷新获取新版本',
            onOk: () => {
              window.location.reload();
            },
          });
        }

        throw error;
      }
    };

    return execute();
  }
}
