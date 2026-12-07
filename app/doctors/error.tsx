'use client';

import { RouteErrorView } from '@/components/feedback/RouteErrorView';

export default function DoctorsError({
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
      badge="Clinical Team"
      title="We couldn't load"
      highlight="our doctors"
      description="We're temporarily unable to load our specialist directory. Please try again in a moment, or explore our treatments."
      secondaryHref="/treatments"
      secondaryLabel="Browse Treatments"
      secondaryIcon="treatments"
    />
  );
}
