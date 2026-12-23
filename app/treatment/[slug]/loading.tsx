import { ListingPageSkeleton } from '@/components/feedback/PageSkeletons';

export default function SpecialtyLoading() {
  return (
    <ListingPageSkeleton
      label="Loading specialty treatments"
      hasHeroActions
      count={4}
      columns={3}
      showFilterBar={false}
      showCardImage
    />
  );
}
