import { PageHero } from '@/components/PageHero';
import { TermsOfUseContent } from '@/components/TermsOfUseContent';

export const metadata = {
  title: 'Terms of Use | Your Medicare Trip',
  description:
    'The terms that apply to using the Your Medicare Trip website and our care facilitation services.',
};

export default function TermsOfUsePage() {
  return (
    <main className="min-h-screen bg-[#fafcfb] pb-20">
      <PageHero
        compact
        breadcrumbs={[{ label: 'Terms of Use' }]}
        title={
          <>
            Terms of{' '}
            <span className="px-2.5 py-0.5 rounded-lg inline-block bg-[rgba(139,210,234,0.28)]">
              use
            </span>
          </>
        }
      />

      <TermsOfUseContent />
    </main>
  );
}
