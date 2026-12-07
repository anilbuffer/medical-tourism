'use client';

import { RouteErrorView } from '@/components/feedback/RouteErrorView';

export default function TreatmentCostsError({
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
      badge="Treatment Pricing"
      title="We couldn't load"
      highlight="treatment costs"
      description="Our starting price comparisons are temporarily unavailable. Please try again, or message our care team for an itemised quote."
      secondaryHref="/treatments"
      secondaryLabel="Browse Treatments"
      secondaryIcon="treatments"
    />
  );
}
