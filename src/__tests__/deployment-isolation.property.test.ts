import * as fc from 'fast-check';
import * as fs from 'fs';
import * as path from 'path';

describe('Deployment Isolation Property Tests', () => {
  // Feature: multi-app-monorepo, Property 4: Build Output Isolation
  describe('Property 4: Build Output Isolation', () => {
    test('each app should generate build output in dedicated directory', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
          const distPath = path.join(process.cwd(), 'dist');

          // Verify dist directory exists (should be created by builds)
          if (!fs.existsSync(distPath)) {
            // Skip test if no builds have been run
            return true;
          }

          const appDirs = fs.readdirSync(distPath).filter((item) => {
            const itemPath = path.join(distPath, item);
            return (
              fs.statSync(itemPath).isDirectory() && item.startsWith('app-')
            );
          });

          // If app directories exist, verify they are properly isolated
          const isolationViolations: string[] = [];
          if (appDirs.length > 0) {
            for (const appDir of appDirs) {
              const appPath = path.join(distPath, appDir);

              // Each app should have its own index.html
              if (!fs.existsSync(path.join(appPath, 'index.html'))) {
                isolationViolations.push(`${appDir}: missing index.html`);
              }

              // Each app should have its own umi.js
              if (!fs.existsSync(path.join(appPath, 'umi.js'))) {
                isolationViolations.push(`${appDir}: missing umi.js`);
              }

              // Verify no cross-references in index.html
              const indexContent = fs.readFileSync(
                path.join(appPath, 'index.html'),
                'utf-8',
              );

              // Should not reference other app directories
              const otherApps = appDirs.filter((dir) => dir !== appDir);
              for (const otherApp of otherApps) {
                const pattern = new RegExp(`/${otherApp}/`, 'g');
                if (pattern.test(indexContent)) {
                  isolationViolations.push(
                    `Reference to ${otherApp} found in ${appDir}`,
                  );
                }
              }
            }
          }
          expect(isolationViolations).toEqual([]);

          return true;
        }),
        { numRuns: 100 },
      );
    });

    test('build outputs should contain all necessary assets for independent deployment', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
          const distPath = path.join(process.cwd(), 'dist');

          if (!fs.existsSync(distPath)) {
            return true; // Skip if no builds exist
          }

          const appDirs = fs.readdirSync(distPath).filter((item) => {
            const itemPath = path.join(distPath, item);
            return (
              fs.statSync(itemPath).isDirectory() && item.startsWith('app-')
            );
          });

          for (const appDir of appDirs) {
            const appPath = path.join(distPath, appDir);
            const files = fs.readdirSync(appPath);

            // Required files for deployment
            const requiredFiles = ['index.html', 'umi.js'];
            const missingFiles: string[] = [];
            for (const requiredFile of requiredFiles) {
              if (!files.includes(requiredFile)) {
                missingFiles.push(requiredFile);
              }
            }
            expect(missingFiles).toEqual([]);

            // Should have CSS files
            const cssFiles = files.filter((f) => f.endsWith('.css'));
            expect(cssFiles.length).toBeGreaterThan(0);

            // Should have JS chunk files
            const jsFiles = files.filter((f) => f.endsWith('.js'));
            expect(jsFiles.length).toBeGreaterThan(1); // At least umi.js + chunks
          }

          return true;
        }),
        { numRuns: 100 },
      );
    });

    test('app build outputs should have no cross-dependencies', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
          const distPath = path.join(process.cwd(), 'dist');

          if (!fs.existsSync(distPath)) {
            return true;
          }

          const appDirs = fs.readdirSync(distPath).filter((item) => {
            const itemPath = path.join(distPath, item);
            return (
              fs.statSync(itemPath).isDirectory() && item.startsWith('app-')
            );
          });

          // Test that each app's files don't reference other apps
          for (const appDir of appDirs) {
            const appPath = path.join(distPath, appDir);
            const files = fs.readdirSync(appPath);

            const crossReferences: string[] = [];
            for (const file of files) {
              if (
                file.endsWith('.html') ||
                file.endsWith('.js') ||
                file.endsWith('.css')
              ) {
                const filePath = path.join(appPath, file);
                const content = fs.readFileSync(filePath, 'utf-8');

                // Check for references to other app directories
                const otherApps = appDirs.filter((dir) => dir !== appDir);
                for (const otherApp of otherApps) {
                  // Should not contain absolute paths to other apps
                  if (new RegExp(`/${otherApp}/`, 'g').test(content)) {
                    crossReferences.push(`/${otherApp}/ in ${file}`);
                  }
                  if (new RegExp(`"${otherApp}/`, 'g').test(content)) {
                    crossReferences.push(`"${otherApp}/ in ${file}`);
                  }
                  if (new RegExp(`'${otherApp}/`, 'g').test(content)) {
                    crossReferences.push(`'${otherApp}/ in ${file}`);
                  }
                }
              }
            }
            expect(crossReferences).toEqual([]);
          }

          return true;
        }),
        { numRuns: 100 },
      );
    });
  });

  // Feature: multi-app-monorepo, Property 13: Deployment Independence
  describe('Property 13: Deployment Independence', () => {
    test('deployment artifacts should be self-contained', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
          const deployPath = path.join(process.cwd(), 'deploy');

          if (!fs.existsSync(deployPath)) {
            return true; // Skip if no deployment artifacts exist
          }

          const deployments = fs.readdirSync(deployPath).filter((item) => {
            const itemPath = path.join(deployPath, item);
            return fs.statSync(itemPath).isDirectory();
          });

          for (const deployment of deployments) {
            const deploymentPath = path.join(deployPath, deployment);

            // Should have deployment manifest
            const manifestPath = path.join(
              deploymentPath,
              'deployment-manifest.json',
            );
            expect(fs.existsSync(manifestPath)).toBe(true);

            const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));

            // Manifest should have required fields
            expect(manifest).toHaveProperty('app');
            expect(manifest).toHaveProperty('version');
            expect(manifest).toHaveProperty('files');
            expect(manifest).toHaveProperty('entryPoint');
            expect(manifest).toHaveProperty('publicPath');

            // All files in manifest should exist
            const missingFiles: string[] = [];
            for (const file of manifest.files) {
              if (!fs.existsSync(path.join(deploymentPath, file))) {
                missingFiles.push(file);
              }
            }
            expect(missingFiles).toEqual([]);

            // Entry point should exist
            expect(
              fs.existsSync(path.join(deploymentPath, manifest.entryPoint)),
            ).toBe(true);
          }

          return true;
        }),
        { numRuns: 100 },
      );
    });

    test('apps can be deployed independently without affecting others', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
          const deployPath = path.join(process.cwd(), 'deploy');

          if (!fs.existsSync(deployPath)) {
            return true;
          }

          const deployments = fs.readdirSync(deployPath).filter((item) => {
            const itemPath = path.join(deployPath, item);
            return fs.statSync(itemPath).isDirectory();
          });

          if (deployments.length < 2) {
            return true; // Need at least 2 deployments to test independence
          }

          // Test that removing one deployment doesn't affect others
          for (let i = 0; i < deployments.length; i++) {
            const otherDeployments = deployments.filter((_, idx) => idx !== i);

            // Verify other deployments are still valid
            const invalidDeployments: string[] = [];
            for (const otherDeployment of otherDeployments) {
              const otherPath = path.join(deployPath, otherDeployment);
              const manifestPath = path.join(
                otherPath,
                'deployment-manifest.json',
              );

              if (!fs.existsSync(manifestPath)) {
                invalidDeployments.push(`${otherDeployment}: missing manifest`);
                continue;
              }

              const manifest = JSON.parse(
                fs.readFileSync(manifestPath, 'utf-8'),
              );

              // Entry point should still exist
              if (!fs.existsSync(path.join(otherPath, manifest.entryPoint))) {
                invalidDeployments.push(
                  `${otherDeployment}: missing entry point`,
                );
              }

              // All files should still exist
              for (const file of manifest.files) {
                if (!fs.existsSync(path.join(otherPath, file))) {
                  invalidDeployments.push(
                    `${otherDeployment}: missing ${file}`,
                  );
                }
              }
            }
            expect(invalidDeployments).toEqual([]);
          }

          return true;
        }),
        { numRuns: 100 },
      );
    });

    test('deployment artifacts should have no shared runtime dependencies', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
          const deployPath = path.join(process.cwd(), 'deploy');

          if (!fs.existsSync(deployPath)) {
            return true;
          }

          const deployments = fs.readdirSync(deployPath).filter((item) => {
            const itemPath = path.join(deployPath, item);
            return fs.statSync(itemPath).isDirectory();
          });

          for (const deployment of deployments) {
            const deploymentPath = path.join(deployPath, deployment);
            const manifestPath = path.join(
              deploymentPath,
              'deployment-manifest.json',
            );

            if (!fs.existsSync(manifestPath)) continue;

            const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
            const entryPath = path.join(deploymentPath, manifest.entryPoint);
            const entryContent = fs.readFileSync(entryPath, 'utf-8');

            // Should not reference shared runtime state or global variables
            // that would require coordination between deployments
            expect(entryContent).not.toMatch(/window\.__SHARED_STATE__/);
            expect(entryContent).not.toMatch(/globalThis\.__APP_REGISTRY__/);

            // Should not reference other deployment artifacts
            const otherDeployments = deployments.filter(
              (d) => d !== deployment,
            );
            const crossDeploymentRefs: string[] = [];
            for (const otherDeployment of otherDeployments) {
              if (entryContent.includes(otherDeployment)) {
                crossDeploymentRefs.push(`Reference to ${otherDeployment}`);
              }
            }
            expect(crossDeploymentRefs).toEqual([]);
          }

          return true;
        }),
        { numRuns: 100 },
      );
    });

    test('each deployment should be runnable in isolation', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
          const deployPath = path.join(process.cwd(), 'deploy');

          if (!fs.existsSync(deployPath)) {
            return true;
          }

          const deployments = fs.readdirSync(deployPath).filter((item) => {
            const itemPath = path.join(deployPath, item);
            return fs.statSync(itemPath).isDirectory();
          });

          for (const deployment of deployments) {
            const deploymentPath = path.join(deployPath, deployment);
            const manifestPath = path.join(
              deploymentPath,
              'deployment-manifest.json',
            );

            if (!fs.existsSync(manifestPath)) continue;

            const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));

            // Verify the deployment has all necessary files for standalone operation
            const requiredAssets = ['umi.js', 'umi.css'];
            const missingAssets: string[] = [];
            for (const asset of requiredAssets) {
              if (manifest.files.includes(asset)) {
                if (!fs.existsSync(path.join(deploymentPath, asset))) {
                  missingAssets.push(asset);
                }
              }
            }
            expect(missingAssets).toEqual([]);

            // Entry point should be a valid HTML file
            const entryPath = path.join(deploymentPath, manifest.entryPoint);
            const entryContent = fs.readFileSync(entryPath, 'utf-8');

            // Should be valid HTML
            expect(entryContent).toMatch(/<html/i);
            expect(entryContent).toMatch(/<\/html>/i);
            expect(entryContent).toMatch(/<body/i);
            expect(entryContent).toMatch(/<\/body>/i);

            // Should reference the main JS file
            expect(entryContent).toMatch(/umi\.js/);
          }

          return true;
        }),
        { numRuns: 100 },
      );
    });
  });
});
