const path = require('path');

module.exports = {
  extends: require.resolve('@umijs/max/eslint'),
  rules: {
    // Additional no-restricted-imports for build-time validation
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: ['**/apps/*/'],
            message:
              'Cross-app imports are not allowed. Apps should be independent.',
          },
          {
            group: ['@/apps/*/'],
            message:
              'Cross-app imports are not allowed. Apps should be independent.',
          },
        ],
      },
    ],
  },
  overrides: [
    {
      // Rules specific to app directories
      files: ['src/apps/**/*'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: ['../../../apps/**'],
                message:
                  'Cross-app imports are not allowed. Use shared infrastructure instead.',
              },
              {
                group: ['../../app-*/**'],
                message:
                  'Cross-app imports are not allowed. Each app should be independent.',
              },
            ],
          },
        ],
      },
    },
    {
      // Rules specific to shared directory
      files: ['src/shared/**/*'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: ['**/apps/**'],
                message:
                  'Shared code cannot import from apps. Keep shared code pure.',
              },
              {
                group: ['@/apps/**'],
                message:
                  'Shared code cannot import from apps. Keep shared code pure.',
              },
              {
                group: ['**/pages/**'],
                message: 'Shared code cannot import app-specific pages.',
              },
              {
                group: ['**/services/**'],
                message: 'Shared code cannot import app-specific services.',
              },
              {
                group: ['**/domain/**'],
                message: 'Shared code cannot import app-specific domain logic.',
              },
              {
                group: ['**/layouts/**'],
                message: 'Shared code cannot import app-specific layouts.',
              },
            ],
          },
        ],
      },
    },
    {
      // Rules for root level files
      files: ['src/*.ts', 'src/*.tsx'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: ['**/apps/app-*/**'],
                message:
                  'Root files should not import from specific apps. Use shared infrastructure.',
              },
              {
                group: ['@/apps/app-*/**'],
                message:
                  'Root files should not import from specific apps. Use shared infrastructure.',
              },
            ],
          },
        ],
      },
    },
  ],
  settings: {
    // Custom plugin resolution
    'import/resolver': {
      alias: {
        map: [['@', path.resolve(__dirname, 'src')]],
        extensions: ['.ts', '.tsx', '.js', '.jsx'],
      },
    },
  },
};
