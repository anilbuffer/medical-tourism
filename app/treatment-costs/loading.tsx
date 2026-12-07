import { ListingPageSkeleton } from '@/components/feedback/PageSkeletons';

export default function TreatmentCostsLoading() {
  return (
    <ListingPageSkeleton
      label="Loading treatment costs"
      bgSurface="bg-[#f4f7f6]"
      count={6}
      columns={3}
      showFilterBar
      showCardImage={false}
    />
  );
}
