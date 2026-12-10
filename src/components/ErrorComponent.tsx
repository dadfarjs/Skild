import { useRouter } from '@tanstack/react-router';
import React from 'react';

const ErrorComponent = ({ error }: any) => {
  const router = useRouter();
  return (
    <div className="p-14 text-center">
      <p className="mb-4 text-lg font-bold text-red-500">
        Oops! Error happened!
      </p>
      <button type="button" onClick={() => router.invalidate()} className="demo-button">
        Try Again
      </button>
      <pre className="text-left">{error.message}</pre>
    </div>
  );
};

export default ErrorComponent;
