'use client';

import { Box, Typography } from '@mui/material';

import { designTokens } from '@rescue-frontend/ui';

import { BrandIcon } from '../../../brand';

const { color, primitives } = designTokens;

interface RescueMapStatusMessageProps {
  message: string;
}

export function RescueMapStatusMessage({
  message,
}: RescueMapStatusMessageProps) {
  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        maxWidth: '70dvw',
        display: 'grid',
        placeItems: 'center',
        mx: 'auto',
      }}
    >
      <Box
        role="status"
        aria-live="polite"
        sx={{
          width: '100%',
          maxWidth: 360,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        <Box
          sx={{
            width: '100%',
            position: 'relative',
            pt: 'calc((100% / 6) + 6px)',
            overflow: 'hidden',
            '& .rescue-loading-runner': {
              position: 'absolute',
              top: 0,
              width: 'calc(100% / 6)',
              aspectRatio: '1 / 1',
              display: 'grid',
              placeItems: 'center',
              transform: 'translate3d(-100%, 0, 0)',
              willChange: 'transform',
              animation: 'rescueLoadRun 1.6s ease-in-out infinite',
            },
            '& .rescue-loading-runner > *': {
              willChange: 'transform',
              animation: 'rescueLoadBounce 0.7s ease-in-out infinite',
              transformOrigin: 'center bottom',
            },
            '@keyframes rescueLoadRun': {
              '0%': {
                transform: 'translate3d(-100%, 0, 0)',
              },
              '100%': {
                transform: 'translate3d(600%, 0, 0)',
              },
            },
            '@keyframes rescueLoadBounce': {
              '0%, 100%': {
                transform: 'translate3d(0, 0, 0) rotate(-2deg)',
              },
              '50%': {
                transform: 'translate3d(0, -4px, 0) rotate(2deg)',
              },
            },
            '@keyframes rescueLoadBar': {
              '0%': {
                transform: 'translate3d(-132%, 0, 0)',
              },
              '100%': {
                transform: 'translate3d(312%, 0, 0)',
              },
            },
          }}
        >
          <Box className="rescue-loading-runner">
            <BrandIcon width="150%" height="100%" />
          </Box>

          <Box
            sx={{
              width: '100%',
              height: 9,
              borderRadius: 999,
              backgroundColor: color.bg.neutral.sunken,
              overflow: 'hidden',
              position: 'relative',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: 0,
                width: '32%',
                borderRadius: 'inherit',
                background: `linear-gradient(90deg, ${color.bg.primary.hover} 0%, ${color.bg.primary.default} 55%, ${primitives.color.orange[300]} 100%)`,
                willChange: 'transform',
                transform: 'translate3d(-132%, 0, 0)',
                animation: 'rescueLoadBar 1.6s ease-in-out infinite',
              },
            }}
          />
        </Box>

        <Typography color="text.secondary">{message}</Typography>
      </Box>
    </Box>
  );
}
