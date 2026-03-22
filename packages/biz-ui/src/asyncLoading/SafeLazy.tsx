import React, { lazy, Suspense } from 'react';
import { RetryManager } from './RetryManager';
import { DefaultLoading, ProgressiveDelayWrapper } from './LoadingStates';
import { ErrorBoundary } from '@sentry/react';
import type { SafeLazyOptions } from './types';
import { Result, Button } from '@slt/base-ui';

// 默认错误视图
const DefaultErrorFallback = (error: any) => {
  let text = '系统开小差了，请刷新重试~';
  if (error?.message?.includes('Failed to fetch dynamically imported module')) {
    text = '发现新版本，请刷新获取最新版本';
  }
  return (
    <Result
      subTitle={text}
      extra={[
        <Button
          key="mainPage"
          onClick={() => {
            window.history.back();
          }}
        >
          返回上一页
        </Button>,
        <Button
          type="primary"
          key="refresh"
          onClick={() => window.location.reload()}
        >
          刷新重试
        </Button>,
      ]}
    />
  );
};

export function createSafeLazy<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
  options: SafeLazyOptions = {
    maxRetries: 2,
    retryDelay: 1000,
  },
): React.LazyExoticComponent<T> {
  const LazyComponent = lazy(() =>
    RetryManager.retryImport(factory, {
      maxRetries: options.maxRetries,
      retryDelay: options.retryDelay,
      onRetry: options.onRetry,
    }),
  );

  const WrappedComponent: React.FC<React.ComponentProps<T>> = (props) => (
    <ErrorBoundary fallback={DefaultErrorFallback}>
      <Suspense
        fallback={
          options.loadingFallback ?? (
            <ProgressiveDelayWrapper>
              <DefaultLoading />
            </ProgressiveDelayWrapper>
          )
        }
      >
        <LazyComponent {...(props as React.ComponentProps<T>)} />
      </Suspense>
    </ErrorBoundary>
  );

  return WrappedComponent as unknown as React.LazyExoticComponent<T>;
}
