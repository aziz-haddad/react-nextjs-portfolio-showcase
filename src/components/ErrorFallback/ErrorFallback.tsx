'use client';

import { Button, Result } from 'antd';
import { useEffect } from 'react';

interface ErrorFallbackProps {
  error: Error & { digest?: string };
  reset: () => void;
}

const ErrorFallback = ({ error, reset }: ErrorFallbackProps) => {
  useEffect(() => {
    // Hook point for a logging service (Sentry, Datadog, ...).
    console.error(error);
  }, [error]);

  return (
    <Result
      status="error"
      title="Something went wrong"
      subTitle="A disturbance in the Force interrupted this page."
      extra={
        <Button type="primary" onClick={reset}>
          Try again
        </Button>
      }
    />
  );
};

export default ErrorFallback;
