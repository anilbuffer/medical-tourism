'use client';

import { RouteErrorView } from '@/components/feedback/RouteErrorView';

export default function SpecialtyError({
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
      badge="Medical Specialty"
      title="We couldn't load"
      highlight="this specialty"
      description="We're having trouble fetching this specialty's treatments right now. Please try again in a moment, or view all medical specialties."
      secondaryHref="/treatments"
      secondaryLabel="All Specialties"
      secondaryIcon="treatments"
    />
  );
}
