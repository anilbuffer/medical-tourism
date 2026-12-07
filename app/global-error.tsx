'use client';

import { useTransition } from 'react';
import { WHATSAPP_URL } from '@/constants/whatsapp';

/**
 * Root-level fallback rendered when `RootLayout` itself throws an unhandled error.
 * Must define its own `<html>` and `<body>` tags with self-contained styles.
 */
export default function GlobalError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const [isRetrying, startTransition] = useTransition();

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          backgroundColor: '#fafcfb',
          color: '#131a1b',
          fontFamily:
            'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
        }}
      >
        <main
          role="alert"
          style={{
            width: '100%',
            maxWidth: '540px',
            backgroundColor: '#ffffff',
            border: '1px solid #e1e6e5',
            borderRadius: '32px',
            padding: '44px 32px',
            textAlign: 'center',
            boxShadow: '0 8px 32px rgba(11, 56, 62, 0.08)',
          }}
        >
          <title>Service Temporarily Unavailable | Your Medicare Trip</title>

          <div
            style={{
              display: 'inline-block',
              padding: '6px 14px',
              borderRadius: '9999px',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              backgroundColor: '#dcf1f8',
              color: '#0b383e',
              marginBottom: '20px',
            }}
          >
            Temporary Disruption
          </div>

          <h1
            style={{
              margin: '0 0 12px',
              fontSize: '28px',
              lineHeight: 1.25,
              fontWeight: 700,
              color: '#0b383e',
            }}
          >
            We hit an unexpected pause
          </h1>

          <p
            style={{
              margin: '0 auto 28px',
              maxWidth: '420px',
              fontSize: '15px',
              lineHeight: 1.6,
              color: '#404948',
            }}
          >
            Please try refreshing the page. If the issue persists, our care coordinators are available directly on WhatsApp.
          </p>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              justifyContent: 'center',
            }}
          >
            <button
              type="button"
              disabled={isRetrying}
              onClick={() => startTransition(() => retry())}
              style={{
                padding: '13px 24px',
                borderRadius: '9999px',
                border: 'none',
                backgroundColor: '#0b383e',
                color: '#ffffff',
                fontSize: '15px',
                fontWeight: 700,
                cursor: 'pointer',
                opacity: isRetrying ? 0.7 : 1,
              }}
            >
              {isRetrying ? 'Retrying…' : 'Try again'}
            </button>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: '13px 24px',
                borderRadius: '9999px',
                border: '1px solid #d6e5e2',
                backgroundColor: '#ffffff',
                color: '#0b383e',
                fontSize: '15px',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Chat on WhatsApp
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
