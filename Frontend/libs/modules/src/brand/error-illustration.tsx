'use client';

import type { CSSProperties } from 'react';
import { designTokens } from '@rescue-frontend/ui';

/** The picture on the error pages: a map pin carrying the status code. */
export function ErrorIllustration({
  code = '404',
  width = 'clamp(160px, 40vw, 200px)',
}: {
  code?: '404' | '403';
  width?: CSSProperties['width'];
}) {
  const { color, typography } = designTokens;
  return (
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label={code}
      focusable="false"
      style={{ width, height: 'auto', display: 'block', margin: '0 auto' }}
    >
      <ellipse
        cx="100"
        cy="184"
        rx="44"
        ry="6"
        fill={color.bg.neutral.subtle}
      />
      <path
        fill={color.brand.secondary.default}
        d="M100 12c-39.800 0-72 32.200-72 72 0 48 54 88 68 97.800a7 7 0 0 0 8 0C118 172 172 132 172 84c0-39.800-32.200-72-72-72Z"
      />
      <circle cx="100" cy="84" r="50" fill={color.bg.neutral.default} />
      <text
        x="100"
        y="96"
        textAnchor="middle"
        fontFamily={typography.heading[800].fontFamily}
        fontSize="36"
        fontWeight="700"
        fill={color.fg.neutral.default}
      >
        {code}
      </text>
    </svg>
  );
}
