'use client';

import { Box } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';

interface BrandIconProps {
  width?: number | string;
  height?: number | string;
  alt?: string;
  sx?: SxProps<Theme>;
}

/**
 * The platform's mark: a neutral placeholder, meant to be replaced with the deploying organisation's
 * own logo. `apps/demo/public/logo.svg` is the same drawing for the favicon and the share image.
 */
export function BrandIcon({
  width = 36,
  height = 24,
  alt = '',
  sx,
}: BrandIconProps) {
  return (
    <Box
      component="span"
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      sx={[
        {
          width,
          height,
          color: '#006685',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          lineHeight: 0,
          userSelect: 'none',
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 254 170"
        xmlns="http://www.w3.org/2000/svg"
        focusable="false"
        preserveAspectRatio="xMidYMid meet"
      >
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M127 8c-33.700 0-61 27.300-61 61 0 42.500 47.200 82.300 57.400 90.400a5.800 5.800 0 0 0 7.200 0C140.800 151.300 188 111.500 188 69c0-33.700-27.300-61-61-61Zm0 36a25 25 0 1 0 0 50 25 25 0 0 0 0-50Z"
        />
      </svg>
    </Box>
  );
}
