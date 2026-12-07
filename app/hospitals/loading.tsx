import { ListingPageSkeleton } from '@/components/feedback/PageSkeletons';

export default function HospitalsLoading() {
  return (
    <ListingPageSkeleton
      label="Loading partner hospitals"
      count={6}
      columns={3}
      showFilterBar
      showCardImage
    />
  );
}
