/**
 * Custom ESLint plugin for multi-app monorepo architecture enforcement
 */

module.exports = {
  rules: {
    'no-cross-app-imports': require('./no-cross-app-imports'),
  },
};
