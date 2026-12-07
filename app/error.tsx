'use client';

import { RouteErrorView } from '@/components/feedback/RouteErrorView';

export default function RootError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <RouteErrorView
      error={error}
      retry={retry}
      badge="Unexpected Error"
      title="We couldn't load"
      highlight="this page"
      description="Something went wrong while preparing this page. Please try again, or return to the homepage to continue exploring treatments."
    />
  );
}
