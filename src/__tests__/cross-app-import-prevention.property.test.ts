import * as fc from 'fast-check';
import * as fs from 'fs';
import * as path from 'path';

function getAllTsFiles(dir: string): string[] {
  const files: string[] = [];

  function traverse(currentDir: string) {
    if (!fs.existsSync(currentDir)) {
      return;
    }

    const entries = fs.readdirSync(currentDir);

    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry);

      if (!fs.existsSync(fullPath)) {
        continue;
      }

      const stat = fs.statSync(fullPath);

      if (stat.isDirectory()) {
        // Skip node_modules, .git, and other hidden directories
        if (
          entry !== 'node_modules' &&
          entry !== '.git' &&
          !entry.startsWith('.') &&
          entry !== 'dist'
        ) {
          traverse(fullPath);
        }
      } else if (entry.endsWith('.ts') || entry.endsWith('.tsx')) {
        files.push(fullPath);
      }
    }
  }

  traverse(dir);
  return files;
}

// Feature: multi-app-monorepo, Property 2: Cross-App Import Prevention
describe('Cross-App Import Prevention Property Tests', () => {
  const srcPath = path.join(__dirname, '../');
  const appsPath = path.join(srcPath, 'apps');

  test('Property 2: Cross-App Import Prevention - no app should import from other apps', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        // Get all app directories
        if (!fs.existsSync(appsPath)) {
          // If no apps directory exists yet, test passes
          return true;
        }

        const appDirs = fs.readdirSync(appsPath).filter((entry) => {
          const fullPath = path.join(appsPath, entry);
          return fs.statSync(fullPath).isDirectory();
        });

        // For each app, verify it doesn't import from other apps
        for (const appDir of appDirs) {
          const appPath = path.join(appsPath, appDir);
          const appFiles = getAllTsFiles(appPath);

          for (const filePath of appFiles) {
            // Skip test files
            if (
              filePath.includes('__tests__') ||
              filePath.includes('.test.') ||
              filePath.includes('.spec.')
            ) {
              continue;
            }

            const content = fs.readFileSync(filePath, 'utf8');
            const importLines = content
              .split('\n')
              .filter(
                (line) =>
                  line.trim().startsWith('import') && line.includes('from'),
              );

            for (const importLine of importLines) {
              // Check for cross-app imports using relative paths
              const crossAppRelativePattern = new RegExp(
                `from\\s+['"]\\.\\..*\\/apps\\/(?!${appDir})`,
              );
              expect(importLine).not.toMatch(crossAppRelativePattern);

              // Check for cross-app imports using absolute paths
              const crossAppAbsolutePattern = new RegExp(
                `from\\s+['"].*\\/apps\\/(?!${appDir})`,
              );
              expect(importLine).not.toMatch(crossAppAbsolutePattern);

              // Check for cross-app imports using @ alias
              const crossAppAliasPattern = new RegExp(
                `from\\s+['"]@\\/apps\\/(?!${appDir})`,
              );
              expect(importLine).not.toMatch(crossAppAliasPattern);

              // Check for specific other app imports (app-a, app-b, etc.)
              const violations: string[] = [];
              for (const otherAppDir of appDirs) {
                if (otherAppDir !== appDir) {
                  const otherAppPattern = new RegExp(
                    `from\\s+['"].*\\/${otherAppDir}\\/`,
                  );
                  const otherAppAliasPattern = new RegExp(
                    `from\\s+['"]@\\/${otherAppDir}\\/`,
                  );

                  if (otherAppPattern.test(importLine)) {
                    violations.push(`Cross-app import detected: ${importLine}`);
                  }
                  if (otherAppAliasPattern.test(importLine)) {
                    violations.push(
                      `Cross-app alias import detected: ${importLine}`,
                    );
                  }
                }
              }
              expect(violations).toEqual([]);
            }
          }
        }

        return true;
      }),
      { numRuns: 100 },
    );
  });

  test('Property 2: Cross-App Import Prevention - apps should only import from shared and their own directories', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        if (!fs.existsSync(appsPath)) {
          return true;
        }

        const appDirs = fs.readdirSync(appsPath).filter((entry) => {
          const fullPath = path.join(appsPath, entry);
          return fs.statSync(fullPath).isDirectory();
        });

        for (const appDir of appDirs) {
          const appPath = path.join(appsPath, appDir);
          const appFiles = getAllTsFiles(appPath);

          for (const filePath of appFiles) {
            // Skip test files
            if (
              filePath.includes('__tests__') ||
              filePath.includes('.test.') ||
              filePath.includes('.spec.')
            ) {
              continue;
            }

            const content = fs.readFileSync(filePath, 'utf8');
            const importLines = content
              .split('\n')
              .filter(
                (line) =>
                  line.trim().startsWith('import') && line.includes('from'),
              );

            for (const importLine of importLines) {
              // Skip external library imports
              if (
                !importLine.includes('./') &&
                !importLine.includes('../') &&
                !importLine.includes('@/')
              ) {
                continue;
              }

              // Allowed imports: own app, shared, and relative imports within app
              const allowedPatterns = [
                // Relative imports within the same app
                /from\s+['"]\.\.?\//,
                // Shared infrastructure imports
                /from\s+['"]@\/shared\//,
                // Own app imports using alias
                new RegExp(`from\\s+['"]@\\/apps\\/${appDir}\\/`),
                // Shared imports using relative paths
                /from\s+['"].*\/shared\//,
              ];

              const isAllowed = allowedPatterns.some((pattern) =>
                pattern.test(importLine),
              );

              // If it's an internal import (starts with @ or contains /), it should be allowed
              const internalImportViolations: string[] = [];
              if (
                importLine.includes('@/') ||
                importLine.includes('../') ||
                importLine.includes('./')
              ) {
                if (!isAllowed) {
                  internalImportViolations.push(
                    `Disallowed internal import: ${importLine}`,
                  );
                }
              }
              expect(internalImportViolations).toEqual([]);
            }
          }
        }

        return true;
      }),
      { numRuns: 100 },
    );
  });

  test('Property 2: Cross-App Import Prevention - shared code should not import from any app', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        const sharedPath = path.join(srcPath, 'shared');

        if (!fs.existsSync(sharedPath)) {
          return true;
        }

        const sharedFiles = getAllTsFiles(sharedPath);

        for (const filePath of sharedFiles) {
          // Skip test files
          if (
            filePath.includes('__tests__') ||
            filePath.includes('.test.') ||
            filePath.includes('.spec.')
          ) {
            continue;
          }

          const content = fs.readFileSync(filePath, 'utf8');
          const importLines = content
            .split('\n')
            .filter(
              (line) =>
                line.trim().startsWith('import') && line.includes('from'),
            );

          for (const importLine of importLines) {
            // Shared code should never import from any app directory
            expect(importLine).not.toMatch(/from\s+['"].*\/apps\//);
            expect(importLine).not.toMatch(/from\s+['"]@\/apps\//);

            // Should not import from pages or services (app-specific directories)
            expect(importLine).not.toMatch(/from\s+['"].*\/pages\//);
            expect(importLine).not.toMatch(/from\s+['"].*\/services\//);
            expect(importLine).not.toMatch(/from\s+['"]@\/pages\//);
            expect(importLine).not.toMatch(/from\s+['"]@\/services\//);

            // Should not import from layouts (app-specific)
            expect(importLine).not.toMatch(/from\s+['"].*\/layouts\//);
            expect(importLine).not.toMatch(/from\s+['"]@\/layouts\//);

            // Should not import from domain (app-specific)
            expect(importLine).not.toMatch(/from\s+['"].*\/domain\//);
            expect(importLine).not.toMatch(/from\s+['"]@\/domain\//);
          }
        }

        return true;
      }),
      { numRuns: 100 },
    );
  });

  test('Property 2: Cross-App Import Prevention - root level files should not import from specific apps', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        // Check root level TypeScript files (like app.ts, access.ts)
        const rootFiles = fs
          .readdirSync(srcPath)
          .filter((file) => file.endsWith('.ts') || file.endsWith('.tsx'))
          .map((file) => path.join(srcPath, file));

        for (const filePath of rootFiles) {
          const content = fs.readFileSync(filePath, 'utf8');
          const importLines = content
            .split('\n')
            .filter(
              (line) =>
                line.trim().startsWith('import') && line.includes('from'),
            );

          for (const importLine of importLines) {
            // Root files should not import from specific apps
            expect(importLine).not.toMatch(/from\s+['"].*\/apps\/app-[a-z]/);
            expect(importLine).not.toMatch(/from\s+['"]@\/apps\/app-[a-z]/);

            // Should only import from shared if importing internal modules
            const rootImportViolations: string[] = [];
            if (importLine.includes('@/') && !importLine.includes('@/shared')) {
              // Allow imports from utils, models, constants at root level
              const allowedRootImports = [
                /@\/utils\//,
                /@\/models\//,
                /@\/constants\//,
                /@\/components\//,
              ];

              const isAllowedRootImport = allowedRootImports.some((pattern) =>
                pattern.test(importLine),
              );

              if (!isAllowedRootImport) {
                rootImportViolations.push(
                  `Disallowed root import: ${importLine}`,
                );
              }
            }
            expect(rootImportViolations).toEqual([]);
          }
        }

        return true;
      }),
      { numRuns: 100 },
    );
  });
});
