'use client';

import { RouteErrorView } from '@/components/feedback/RouteErrorView';

export default function TreatmentsError({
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
      badge="Treatments Directory"
      title="We couldn't load"
      highlight="medical treatments"
      description="We're having trouble fetching our latest treatment directory right now. Please try again in a moment, or explore our partner hospitals."
      secondaryHref="/hospitals"
      secondaryLabel="Partner Hospitals"
      secondaryIcon="hospitals"
    />
  );
}
