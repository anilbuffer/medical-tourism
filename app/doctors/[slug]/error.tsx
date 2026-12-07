'use client';

import { RouteErrorView } from '@/components/feedback/RouteErrorView';

export default function DoctorDetailError({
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
      badge="Specialist Profile"
      title="We couldn't load"
      highlight="this doctor's profile"
      description="Qualifications, hospital affiliations, and treatment details could not be loaded right now. Please try again or view all specialists."
      secondaryHref="/doctors"
      secondaryLabel="All Doctors"
      secondaryIcon="doctors"
    />
  );
}
