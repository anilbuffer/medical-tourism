import { ListingPageSkeleton } from '@/components/feedback/PageSkeletons';

export default function TreatmentsLoading() {
  return (
    <ListingPageSkeleton
      label="Loading medical treatments"
      hasHeroActions
      count={6}
      columns={3}
      showFilterBar
      showCardImage
    />
  );
}
