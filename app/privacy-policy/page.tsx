import { PageHero } from '@/components/PageHero';
import { PrivacyPolicyContent } from '@/components/PrivacyPolicyContent';

export const metadata = {
  title: 'Privacy Policy | Your Medicare Trip',
  description:
    'How Your Medicare Trip collects, uses and protects personal and health information under India’s Digital Personal Data Protection Act, 2023.',
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-[#fafcfb] pb-20">
      <PageHero
        compact
        breadcrumbs={[{ label: 'Privacy Policy' }]}
        title={
          <>
            Privacy{' '}
            <span className="px-2.5 py-0.5 rounded-lg inline-block bg-[rgba(139,210,234,0.28)]">
              policy
            </span>
          </>
        }
      />

      <PrivacyPolicyContent />
    </main>
  );
}
