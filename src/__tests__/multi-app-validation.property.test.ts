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

describe('Multi-App Validation Property Tests', () => {
  const srcPath = path.join(__dirname, '../');
  const appsPath = path.join(srcPath, 'apps');
  const sharedPath = path.join(srcPath, 'shared');

  // Feature: multi-app-monorepo, Property 3: App Independence
  describe('Property 3: App Independence', () => {
    test('any app should be removable without affecting other apps', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
          if (!fs.existsSync(appsPath)) {
            return true;
          }

          const appDirs = fs.readdirSync(appsPath).filter((entry) => {
            const fullPath = path.join(appsPath, entry);
            return fs.statSync(fullPath).isDirectory();
          });

          // For each app, verify no other app imports from it
          for (const appDir of appDirs) {
            const otherApps = appDirs.filter((dir) => dir !== appDir);

            for (const otherAppDir of otherApps) {
              const otherAppPath = path.join(appsPath, otherAppDir);
              const otherAppFiles = getAllTsFiles(otherAppPath);

              for (const filePath of otherAppFiles) {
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

                const violations: string[] = [];
                for (const importLine of importLines) {
                  // Other apps should not import from this app
                  if (
                    new RegExp(`from\\s+['"].*\\/apps\\/${appDir}`).test(
                      importLine,
                    )
                  ) {
                    violations.push(`Import from ${appDir}: ${importLine}`);
                  }
                  if (
                    new RegExp(`from\\s+['"]@\\/apps\\/${appDir}`).test(
                      importLine,
                    )
                  ) {
                    violations.push(
                      `Alias import from ${appDir}: ${importLine}`,
                    );
                  }
                }
                expect(violations).toEqual([]);
              }
            }

            // Verify no shared code imports from this app
            const sharedViolations: string[] = [];
            if (fs.existsSync(sharedPath)) {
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
                  // Shared code should not import from any app
                  if (
                    new RegExp(`from\\s+['"].*\\/apps\\/${appDir}`).test(
                      importLine,
                    )
                  ) {
                    sharedViolations.push(
                      `Shared imports ${appDir}: ${importLine}`,
                    );
                  }
                  if (
                    new RegExp(`from\\s+['"]@\\/apps\\/${appDir}`).test(
                      importLine,
                    )
                  ) {
                    sharedViolations.push(
                      `Shared alias imports ${appDir}: ${importLine}`,
                    );
                  }
                }
              }
            }
            expect(sharedViolations).toEqual([]);
          }

          return true;
        }),
        { numRuns: 100 },
      );
    });

    test('each app should have independent entry points and routing', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
          if (!fs.existsSync(appsPath)) {
            return true;
          }

          const appDirs = fs.readdirSync(appsPath).filter((entry) => {
            const fullPath = path.join(appsPath, entry);
            return fs.statSync(fullPath).isDirectory();
          });

          for (const appDir of appDirs) {
            const appPath = path.join(appsPath, appDir);

            // Each app should have its own main.tsx entry point
            const mainTsxPath = path.join(appPath, 'main.tsx');
            expect(fs.existsSync(mainTsxPath)).toBe(true);

            const mainContent = fs.readFileSync(mainTsxPath, 'utf8');

            // Should have BrowserRouter with app-specific basename
            expect(mainContent).toMatch(
              new RegExp(`basename\\s*=\\s*['"]\\/${appDir}['"]`),
            );

            // Should export default AppMain function
            expect(mainContent).toMatch(
              /export\s+default\s+function\s+AppMain/,
            );

            // Each app should have its own routes.tsx
            const routesPath = path.join(appPath, 'routes.tsx');
            expect(fs.existsSync(routesPath)).toBe(true);

            const routesContent = fs.readFileSync(routesPath, 'utf8');

            // Should export AppRoutes component
            expect(routesContent).toMatch(/export\s+function\s+AppRoutes/);

            // Should use React Router components
            expect(routesContent).toMatch(/Routes/);
            expect(routesContent).toMatch(/Route/);

            // Each app should have its own app.ts configuration
            const appTsPath = path.join(appPath, 'app.ts');
            expect(fs.existsSync(appTsPath)).toBe(true);

            const appTsContent = fs.readFileSync(appTsPath, 'utf8');

            // Should have app-specific configuration
            expect(appTsContent).toMatch(/getInitialState|layout|dva/);
          }

          return true;
        }),
        { numRuns: 100 },
      );
    });

    test('apps should maintain independent directory structures', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
          if (!fs.existsSync(appsPath)) {
            return true;
          }

          const appDirs = fs.readdirSync(appsPath).filter((entry) => {
            const fullPath = path.join(appsPath, entry);
            return fs.statSync(fullPath).isDirectory();
          });

          for (const appDir of appDirs) {
            const appPath = path.join(appsPath, appDir);

            // Required app structure
            const requiredStructure = [
              'main.tsx',
              'app.ts',
              'routes.tsx',
              'pages',
              'layouts',
              'domain',
              'services',
              'components',
            ];

            const missingItems: string[] = [];
            for (const item of requiredStructure) {
              const itemPath = path.join(appPath, item);
              if (!fs.existsSync(itemPath)) {
                missingItems.push(item);
              }
            }
            expect(missingItems).toEqual([]);

            // Verify pages directory has content
            const pagesPath = path.join(appPath, 'pages');
            const pagesContent = fs.readdirSync(pagesPath);
            expect(pagesContent.length).toBeGreaterThan(0);

            // Verify layouts directory has content
            const layoutsPath = path.join(appPath, 'layouts');
            const layoutsContent = fs.readdirSync(layoutsPath);
            expect(layoutsContent.length).toBeGreaterThan(0);
          }

          return true;
        }),
        { numRuns: 100 },
      );
    });
  });

  // Feature: multi-app-monorepo, Property 4: Build Output Isolation
  describe('Property 4: Build Output Isolation', () => {
    test('build configuration should support independent app outputs', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
          // Check .umirc.ts configuration
          const umircPath = path.join(process.cwd(), '.umirc.ts');
          expect(fs.existsSync(umircPath)).toBe(true);

          const umircContent = fs.readFileSync(umircPath, 'utf8');

          // Should have route configuration for each app
          const routeConfigViolations: string[] = [];
          if (fs.existsSync(appsPath)) {
            const appDirs = fs.readdirSync(appsPath).filter((entry) => {
              const fullPath = path.join(appsPath, entry);
              return fs.statSync(fullPath).isDirectory();
            });

            for (const appDir of appDirs) {
              // Should have route configuration for this app
              const pathPattern = new RegExp(
                `path\\s*:\\s*['"]\\/${appDir}['"]`,
              );
              if (!pathPattern.test(umircContent)) {
                routeConfigViolations.push(`Missing path config for ${appDir}`);
              }

              // Should have component mapping for this app
              const componentPattern = new RegExp(
                `component\\s*:\\s*['"]@\\/apps\\/${appDir}\\/main['"]`,
              );
              if (!componentPattern.test(umircContent)) {
                routeConfigViolations.push(
                  `Missing component config for ${appDir}`,
                );
              }
            }
          }
          expect(routeConfigViolations).toEqual([]);

          // Should have output path configuration
          expect(umircContent).toMatch(/outputPath\s*:\s*['"]dist['"]/);

          // Should have public path configuration
          expect(umircContent).toMatch(/publicPath\s*:/);

          return true;
        }),
        { numRuns: 100 },
      );
    });

    test('convention routes should exclude app directories to prevent conflicts', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
          const umircPath = path.join(process.cwd(), '.umirc.ts');
          const umircContent = fs.readFileSync(umircPath, 'utf8');

          // Should exclude apps directory from auto-routing
          expect(umircContent).toMatch(/conventionRoutes/);
          expect(umircContent).toMatch(/exclude/);
          expect(umircContent).toMatch(/\/\\\/apps\\\//);

          // Should exclude shared directory from auto-routing
          expect(umircContent).toMatch(/\/\\\/shared\\\//);

          return true;
        }),
        { numRuns: 100 },
      );
    });

    test('each app should have dedicated route configuration with base paths', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
          if (!fs.existsSync(appsPath)) {
            return true;
          }

          const appDirs = fs.readdirSync(appsPath).filter((entry) => {
            const fullPath = path.join(appsPath, entry);
            return fs.statSync(fullPath).isDirectory();
          });

          const umircPath = path.join(process.cwd(), '.umirc.ts');
          const umircContent = fs.readFileSync(umircPath, 'utf8');

          for (const appDir of appDirs) {
            // Each app should have its own route configuration
            expect(umircContent).toMatch(
              new RegExp(`path\\s*:\\s*['"]\\/${appDir}['"]`),
            );

            // Should have wildcard route for SPA routing
            expect(umircContent).toMatch(
              new RegExp(`path\\s*:\\s*['"]\\/${appDir}\\/\\*['"]`),
            );

            // App main.tsx should use correct basename
            const basenameViolations: string[] = [];
            const mainTsxPath = path.join(appsPath, appDir, 'main.tsx');
            if (fs.existsSync(mainTsxPath)) {
              const mainContent = fs.readFileSync(mainTsxPath, 'utf8');
              const basenamePattern = new RegExp(
                `basename\\s*=\\s*['"]\\/${appDir}['"]`,
              );
              if (!basenamePattern.test(mainContent)) {
                basenameViolations.push(
                  `${appDir}: incorrect basename in main.tsx`,
                );
              }
            }
            expect(basenameViolations).toEqual([]);
          }

          return true;
        }),
        { numRuns: 100 },
      );
    });
  });

  // Feature: multi-app-monorepo, Property 12: Micro-Frontend Readiness
  describe('Property 12: Micro-Frontend Readiness', () => {
    test('each app should expose a single root component for future Module Federation', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
          if (!fs.existsSync(appsPath)) {
            return true;
          }

          const appDirs = fs.readdirSync(appsPath).filter((entry) => {
            const fullPath = path.join(appsPath, entry);
            return fs.statSync(fullPath).isDirectory();
          });

          for (const appDir of appDirs) {
            const mainTsxPath = path.join(appsPath, appDir, 'main.tsx');
            expect(fs.existsSync(mainTsxPath)).toBe(true);

            const mainContent = fs.readFileSync(mainTsxPath, 'utf8');

            // Should export a single default function component
            expect(mainContent).toMatch(
              /export\s+default\s+function\s+AppMain/,
            );

            // Should be self-contained with BrowserRouter
            expect(mainContent).toMatch(/BrowserRouter/);

            // Should have proper basename for routing isolation
            expect(mainContent).toMatch(
              new RegExp(`basename\\s*=\\s*['"]\\/${appDir}['"]`),
            );

            // Should use AuthGuard for authentication
            expect(mainContent).toMatch(/AuthGuard/);

            // Should have its own layout
            expect(mainContent).toMatch(/AppLayout/);

            // Should have its own routes
            expect(mainContent).toMatch(/AppRoutes/);
          }

          return true;
        }),
        { numRuns: 100 },
      );
    });

    test('apps should maintain no shared runtime state between each other', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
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

              // Should not create global contexts that span apps
              expect(content).not.toMatch(/createContext.*global/i);
              expect(content).not.toMatch(/Provider.*global/i);

              // Should not use global state stores
              expect(content).not.toMatch(/window\.__GLOBAL_STATE__/);
              expect(content).not.toMatch(/global\.state/);

              // Should not share Redux stores between apps
              expect(content).not.toMatch(/store.*global/i);
              expect(content).not.toMatch(/configureStore.*global/i);

              // Should use only stateless shared infrastructure
              const importLines = content
                .split('\n')
                .filter(
                  (line) =>
                    line.trim().startsWith('import') && line.includes('from'),
                );

              for (const importLine of importLines) {
                // When importing from shared, should only import stateless utilities
                const statefulViolations: string[] = [];
                if (importLine.includes('@/shared/')) {
                  // Should not import stateful shared modules
                  if (/shared.*context/i.test(importLine)) {
                    statefulViolations.push(`Context import: ${importLine}`);
                  }
                  if (/shared.*provider/i.test(importLine)) {
                    statefulViolations.push(`Provider import: ${importLine}`);
                  }
                  if (/shared.*store/i.test(importLine)) {
                    statefulViolations.push(`Store import: ${importLine}`);
                  }
                }
                expect(statefulViolations).toEqual([]);
              }
            }
          }

          return true;
        }),
        { numRuns: 100 },
      );
    });

    test('authentication should remain infrastructure-based and portable', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
          // Check shared auth implementation
          const authPath = path.join(sharedPath, 'auth');
          if (!fs.existsSync(authPath)) {
            return true;
          }

          const authFiles = getAllTsFiles(authPath);

          for (const filePath of authFiles) {
            // Skip test files
            if (
              filePath.includes('__tests__') ||
              filePath.includes('.test.') ||
              filePath.includes('.spec.')
            ) {
              continue;
            }

            const content = fs.readFileSync(filePath, 'utf8');

            // Collect violations for different auth file types
            const authViolations: string[] = [];

            // Auth should be stateless (using localStorage/cookies, not React state)
            if (filePath.includes('token.store')) {
              if (!/localStorage|sessionStorage|cookie/i.test(content)) {
                authViolations.push(
                  `${filePath}: token.store should use localStorage/sessionStorage/cookie`,
                );
              }
              if (/useState|useContext|createContext/.test(content)) {
                authViolations.push(
                  `${filePath}: token.store should not use React state`,
                );
              }
            }

            // Auth API should be pure functions
            if (filePath.includes('auth.api')) {
              if (!/static\s+async|export\s+async/.test(content)) {
                authViolations.push(
                  `${filePath}: auth.api should have async functions`,
                );
              }
              if (/useState|useContext|createContext/.test(content)) {
                authViolations.push(
                  `${filePath}: auth.api should not use React state`,
                );
              }
            }

            // Auth guard should be a simple HOC
            if (filePath.includes('auth.guard')) {
              if (!/function.*AuthGuard|const.*AuthGuard/.test(content)) {
                authViolations.push(
                  `${filePath}: auth.guard should define AuthGuard function`,
                );
              }
              if (/createContext|Provider.*children/.test(content)) {
                authViolations.push(
                  `${filePath}: auth.guard should not use Context/Provider`,
                );
              }
            }

            expect(authViolations).toEqual([]);
          }

          // Verify apps use auth infrastructure correctly
          const appAuthViolations: string[] = [];
          if (fs.existsSync(appsPath)) {
            const appDirs = fs.readdirSync(appsPath).filter((entry) => {
              const fullPath = path.join(appsPath, entry);
              return fs.statSync(fullPath).isDirectory();
            });

            for (const appDir of appDirs) {
              const mainTsxPath = path.join(appsPath, appDir, 'main.tsx');
              if (fs.existsSync(mainTsxPath)) {
                const mainContent = fs.readFileSync(mainTsxPath, 'utf8');

                // Should import AuthGuard from shared
                if (
                  !/import.*AuthGuard.*from.*@\/shared\/auth/.test(mainContent)
                ) {
                  appAuthViolations.push(
                    `${appDir}: should import AuthGuard from shared`,
                  );
                }

                // Should wrap app with AuthGuard
                if (!/<AuthGuard>/.test(mainContent)) {
                  appAuthViolations.push(
                    `${appDir}: should wrap app with AuthGuard`,
                  );
                }
              }
            }
          }
          expect(appAuthViolations).toEqual([]);

          return true;
        }),
        { numRuns: 100 },
      );
    });

    test('apps should be independently runnable for micro-frontend extraction', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
          if (!fs.existsSync(appsPath)) {
            return true;
          }

          const appDirs = fs.readdirSync(appsPath).filter((entry) => {
            const fullPath = path.join(appsPath, entry);
            return fs.statSync(fullPath).isDirectory();
          });

          for (const appDir of appDirs) {
            const appPath = path.join(appsPath, appDir);

            // Each app should have all necessary files for independent operation
            const requiredFiles = [
              'main.tsx', // Entry point
              'app.ts', // App configuration
              'routes.tsx', // Routing
            ];

            const missingFiles: string[] = [];
            for (const file of requiredFiles) {
              const filePath = path.join(appPath, file);
              if (!fs.existsSync(filePath)) {
                missingFiles.push(file);
              }
            }
            expect(missingFiles).toEqual([]);

            // Each app should have its own pages and layouts
            const pagesPath = path.join(appPath, 'pages');
            const layoutsPath = path.join(appPath, 'layouts');

            expect(fs.existsSync(pagesPath)).toBe(true);
            expect(fs.existsSync(layoutsPath)).toBe(true);

            // Verify pages directory has content
            const pagesContent = fs.readdirSync(pagesPath);
            expect(pagesContent.length).toBeGreaterThan(0);

            // Verify layouts directory has content
            const layoutsContent = fs.readdirSync(layoutsPath);
            expect(layoutsContent.length).toBeGreaterThan(0);

            // Each app should have its own domain models and services
            const domainPath = path.join(appPath, 'domain');
            const servicesPath = path.join(appPath, 'services');

            expect(fs.existsSync(domainPath)).toBe(true);
            expect(fs.existsSync(servicesPath)).toBe(true);

            // Main.tsx should be self-contained
            const mainTsxPath = path.join(appPath, 'main.tsx');
            const mainContent = fs.readFileSync(mainTsxPath, 'utf8');

            // Should have its own router setup
            expect(mainContent).toMatch(/BrowserRouter/);
            expect(mainContent).toMatch(/basename/);

            // Should have complete app structure
            expect(mainContent).toMatch(/AuthGuard/);
            expect(mainContent).toMatch(/AppLayout/);
            expect(mainContent).toMatch(/AppRoutes/);
          }

          return true;
        }),
        { numRuns: 100 },
      );
    });
  });
});
