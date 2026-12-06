import { defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';

export default defineConfig({
  optimizeDeps: {
    include: [
      '@ui-sdk/web/accordion',
      '@ui-sdk/web/button',
      '@ui-sdk/web/checkbox',
      '@ui-sdk/web/collapsible',
      '@ui-sdk/web/combobox',
      '@ui-sdk/web/dialog',
      '@ui-sdk/web/field',
      '@ui-sdk/web/file-input',
      '@ui-sdk/web/input',
      '@ui-sdk/web/meter',
      '@ui-sdk/web/otp-input',
      '@ui-sdk/web/password-input',
      '@ui-sdk/web/progress',
      '@ui-sdk/web/radio',
      '@ui-sdk/web/rating',
      '@ui-sdk/web/segmented-control',
      '@ui-sdk/web/select',
      '@ui-sdk/web/slider',
      '@ui-sdk/web/switch',
      '@ui-sdk/web/tabs',
      '@ui-sdk/web/textarea',
      '@ui-sdk/web/toggle',
    ],
  },
  test: {
    include: ['tests/**/*.test.ts'],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }],
      commands: {
        emulateMedia: async (
          ctx,
          options: {
            colorScheme?: 'light' | 'dark' | 'no-preference' | null;
            forcedColors?: 'active' | 'none' | null;
            reducedMotion?: 'reduce' | 'no-preference' | null;
            contrast?: 'more' | 'no-preference' | null;
          },
        ) => {
          await ctx.page.emulateMedia(options);
        },
      },
    },
  },
});
