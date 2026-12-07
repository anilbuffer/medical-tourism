'use client';

import { RouteErrorView } from '@/components/feedback/RouteErrorView';

export default function HospitalsError({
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
      badge="Partner Hospitals"
      title="We couldn't load"
      highlight="partner hospitals"
      description="We're unable to reach our hospital directory at the moment. Please try again, or explore our specialist doctors."
      secondaryHref="/doctors"
      secondaryLabel="Meet Our Doctors"
      secondaryIcon="doctors"
    />
  );
}
