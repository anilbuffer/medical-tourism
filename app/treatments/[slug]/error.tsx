'use client';

import { RouteErrorView } from '@/components/feedback/RouteErrorView';

export default function TreatmentDetailError({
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
      badge="Treatment Details"
      title="We couldn't load"
      highlight="this treatment"
      description="The treatment overview and cost details could not be loaded right now. Please retry, or return to all medical treatments."
      secondaryHref="/treatments"
      secondaryLabel="All Treatments"
      secondaryIcon="treatments"
    />
  );
}
