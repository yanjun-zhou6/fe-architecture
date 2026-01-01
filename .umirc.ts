import { defineConfig } from '@umijs/max';

const env = process.env.UMI_ENV;

// Base configuration
const baseConfig = {
  antd: {},
  access: {},
  model: {},
  initialState: {},
  request: {},
  layout: {
    title: '@umijs/max',
  },
  npmClient: 'npm' as const,
  conventionRoutes: {
    exclude: [/\/apps\//, /\/shared\//],
  },
  esbuildMinifyIIFE: true,
};

function getConfig() {
  // App-specific configurations
  if (env === 'app-a') {
    return defineConfig({
      ...baseConfig,
      layout: {
        title: 'App A',
      },
      routes: [
        {
          path: '/login',
          component: '@/apps/app-a/pages/Login',
        },
        {
          path: '/',
          component: '@/apps/app-a/main',
          routes: [
            {
              path: '/',
              redirect: '/home',
            },
            {
              path: '/home',
              component: '@/apps/app-a/pages/Home',
            },
            {
              path: '/access',
              component: '@/apps/app-a/pages/Access',
            },
            {
              path: '/table',
              component: '@/apps/app-a/pages/Table',
            },
            {
              path: '/error-handling',
              component: '@/apps/app-a/pages/ErrorHandling/ErrorHandlingMain',
            },
          ],
        },
      ],
      outputPath: 'dist/app-a',
      publicPath: '/app-a/',
    });
  } else if (env === 'app-b') {
    return defineConfig({
      ...baseConfig,
      layout: {
        title: 'App B',
      },
      routes: [
        {
          path: '/',
          component: '@/apps/app-b/main',
          routes: [
            {
              path: '/',
              redirect: '/dashboard',
            },
            {
              path: '/dashboard',
              component: '@/apps/app-b/pages/Dashboard',
            },
            {
              path: '/analytics',
              component: '@/apps/app-b/pages/Analytics',
            },
            {
              path: '/reports',
              component: '@/apps/app-b/pages/Reports',
            },
          ],
        },
      ],
      outputPath: 'dist/app-b',
      publicPath: '/app-b/',
    });
  } else {
    // Default configuration for development (all apps together)
    return defineConfig({
      ...baseConfig,
      routes: [
        {
          path: '/',
          redirect: '/app-a',
        },
        {
          path: '/app-a',
          component: '@/apps/app-a/main',
          routes: [
            {
              path: '/app-a/*',
              component: '@/apps/app-a/main',
            },
          ],
        },
        {
          path: '/app-b',
          component: '@/apps/app-b/main',
          routes: [
            {
              path: '/app-b/*',
              component: '@/apps/app-b/main',
            },
          ],
        },
      ],
      outputPath: 'dist',
      publicPath: '/',
    });
  }
}

export default getConfig();
