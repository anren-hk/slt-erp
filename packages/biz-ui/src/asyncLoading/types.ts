export type RetryOptions = {
  maxRetries?: number;
  retryDelay?: number;
  onRetry?: (attempt: number) => void;
};

export type SafeLazyOptions = RetryOptions & {
  loadingFallback?: React.ReactNode;
  errorFallback?: React.ReactNode;
  suspense?: boolean;
};
