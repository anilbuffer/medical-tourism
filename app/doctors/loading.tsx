import { ListingPageSkeleton } from '@/components/feedback/PageSkeletons';

export default function DoctorsLoading() {
  return (
    <ListingPageSkeleton
      label="Loading specialist doctors"
      count={6}
      columns={3}
      showFilterBar
      showSearch
      showCardImage
    />
  );
}
