/**
 * ESLint rule to prevent cross-app imports in multi-app monorepo
 * Validates Requirements 7.1, 7.3 - architectural enforcement
 */

const path = require('path');
const fs = require('fs');

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Prevent cross-app imports to maintain app independence',
      category: 'Architecture',
      recommended: true,
    },
    fixable: null,
    schema: [],
    messages: {
      crossAppImport:
        'Cross-app import detected: "{{importPath}}". Apps should be independent and not import from each other.',
      sharedImportFromApp:
        'Shared code cannot import from app: "{{importPath}}". Keep shared code pure.',
      rootImportFromApp:
        'Root files should not import from specific apps: "{{importPath}}". Use shared infrastructure.',
    },
  },

  create(context) {
    const filename = context.getFilename();
    const sourceCode = context.getSourceCode();

    // Get the source root directory
    const srcDir = path.resolve(process.cwd(), 'src');
    const relativePath = path.relative(srcDir, filename);

    // Determine the current context (app, shared, root)
    const currentContext = getCurrentContext(relativePath);

    return {
      ImportDeclaration(node) {
        const importPath = node.source.value;

        // Skip external imports
        if (!isInternalImport(importPath)) {
          return;
        }

        const resolvedImportPath = resolveImportPath(
          importPath,
          filename,
          srcDir,
        );

        if (currentContext.type === 'app') {
          checkAppImports(
            context,
            node,
            importPath,
            resolvedImportPath,
            currentContext.appName,
          );
        } else if (currentContext.type === 'shared') {
          checkSharedImports(context, node, importPath, resolvedImportPath);
        } else if (currentContext.type === 'root') {
          checkRootImports(context, node, importPath, resolvedImportPath);
        }
      },
    };
  },
};

function getCurrentContext(relativePath) {
  if (relativePath.startsWith('apps/')) {
    const appMatch = relativePath.match(/^apps\/([^/]+)/);
    return {
      type: 'app',
      appName: appMatch ? appMatch[1] : null,
    };
  } else if (relativePath.startsWith('shared/')) {
    return { type: 'shared' };
  } else if (!relativePath.includes('/')) {
    return { type: 'root' };
  }

  return { type: 'other' };
}

function isInternalImport(importPath) {
  return (
    importPath.startsWith('./') ||
    importPath.startsWith('../') ||
    importPath.startsWith('@/')
  );
}

function resolveImportPath(importPath, currentFile, srcDir) {
  if (importPath.startsWith('@/')) {
    // Handle alias imports
    return importPath.replace('@/', '');
  } else if (importPath.startsWith('./') || importPath.startsWith('../')) {
    // Handle relative imports
    const currentDir = path.dirname(currentFile);
    const resolved = path.resolve(currentDir, importPath);
    return path.relative(srcDir, resolved);
  }

  return importPath;
}

function checkAppImports(
  context,
  node,
  importPath,
  resolvedImportPath,
  currentAppName,
) {
  // Check for cross-app imports
  const crossAppPattern = /^apps\/([^/]+)/;
  const match = resolvedImportPath.match(crossAppPattern);

  if (match && match[1] !== currentAppName) {
    context.report({
      node,
      messageId: 'crossAppImport',
      data: { importPath },
    });
  }

  // Also check alias-based cross-app imports
  if (importPath.startsWith('@/apps/')) {
    const aliasMatch = importPath.match(/@\/apps\/([^/]+)/);
    if (aliasMatch && aliasMatch[1] !== currentAppName) {
      context.report({
        node,
        messageId: 'crossAppImport',
        data: { importPath },
      });
    }
  }
}

function checkSharedImports(context, node, importPath, resolvedImportPath) {
  // Shared code should not import from any app
  if (resolvedImportPath.startsWith('apps/')) {
    context.report({
      node,
      messageId: 'sharedImportFromApp',
      data: { importPath },
    });
  }

  // Check alias-based app imports
  if (importPath.startsWith('@/apps/')) {
    context.report({
      node,
      messageId: 'sharedImportFromApp',
      data: { importPath },
    });
  }

  // Check for app-specific directory imports
  const appSpecificPatterns = [
    /\/pages\//,
    /\/services\//,
    /\/domain\//,
    /\/layouts\//,
  ];

  for (const pattern of appSpecificPatterns) {
    if (pattern.test(resolvedImportPath) || pattern.test(importPath)) {
      context.report({
        node,
        messageId: 'sharedImportFromApp',
        data: { importPath },
      });
    }
  }
}

function checkRootImports(context, node, importPath, resolvedImportPath) {
  // Root files should not import from specific apps
  if (resolvedImportPath.startsWith('apps/app-')) {
    context.report({
      node,
      messageId: 'rootImportFromApp',
      data: { importPath },
    });
  }

  // Check alias-based specific app imports
  if (importPath.match(/@\/apps\/app-[a-z]/)) {
    context.report({
      node,
      messageId: 'rootImportFromApp',
      data: { importPath },
    });
  }
}
