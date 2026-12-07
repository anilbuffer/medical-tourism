'use client';

import { RouteErrorView } from '@/components/feedback/RouteErrorView';

export default function HospitalDetailError({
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
      badge="Hospital Profile"
      title="We couldn't load"
      highlight="this hospital"
      description="Hospital accreditations, specialties, and specialist listings could not be loaded right now. Please try again or view all partner hospitals."
      secondaryHref="/hospitals"
      secondaryLabel="All Hospitals"
      secondaryIcon="hospitals"
    />
  );
}
