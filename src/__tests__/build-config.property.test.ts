import * as fc from 'fast-check';
import * as fs from 'fs';
import * as path from 'path';

describe('Build Configuration Property Tests', () => {
  // Feature: multi-app-monorepo, Property 10: Build Configuration Compliance
  describe('Property 10: Build Configuration Compliance', () => {
    test('umirc configuration should contain route-based app loading configuration', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
          // Read the .umirc.ts file
          const umircPath = path.join(process.cwd(), '.umirc.ts');
          expect(fs.existsSync(umircPath)).toBe(true);

          const umircContent = fs.readFileSync(umircPath, 'utf-8');

          // Should have route configuration for app loading
          expect(umircContent).toMatch(/routes\s*:\s*\[/);

          // Should map app-a to its main component
          expect(umircContent).toMatch(
            /component\s*:\s*['"]@\/apps\/app-a\/main['"]/,
          );

          // Should have output path configuration
          expect(umircContent).toMatch(/outputPath\s*:\s*['"]dist['"]/);

          return true;
        }),
        { numRuns: 100 },
      );
    });

    test('build configuration should support deployment isolation', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
          const umircPath = path.join(process.cwd(), '.umirc.ts');
          const umircContent = fs.readFileSync(umircPath, 'utf-8');

          // Should have public path configuration
          expect(umircContent).toMatch(/publicPath\s*:/);

          // Should disable convention routes to prevent conflicts
          expect(umircContent).toMatch(/conventionRoutes\s*:/);
          expect(umircContent).toMatch(/exclude\s*:/);

          return true;
        }),
        { numRuns: 100 },
      );
    });
  });

  // Feature: multi-app-monorepo, Property 11: Route Merging at Build Time
  describe('Property 11: Route Merging at Build Time', () => {
    test('route configuration should merge app-specific routes with base paths', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
          const umircPath = path.join(process.cwd(), '.umirc.ts');
          const umircContent = fs.readFileSync(umircPath, 'utf-8');

          // Should have route configuration that includes app base paths
          expect(umircContent).toMatch(/path\s*:\s*['"]\/app-a/);

          // Should have component mapping to app main
          expect(umircContent).toMatch(
            /component\s*:\s*['"]@\/apps\/app-a\/main['"]/,
          );

          // Should have root redirect
          expect(umircContent).toMatch(/redirect\s*:\s*['"]\/app-a['"]/);

          return true;
        }),
        { numRuns: 100 },
      );
    });

    test('convention routes should exclude app and shared directories', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
          const umircPath = path.join(process.cwd(), '.umirc.ts');
          const umircContent = fs.readFileSync(umircPath, 'utf-8');

          // Should exclude apps directory from auto-routing
          expect(umircContent).toMatch(/\/\\\/apps\\\//);

          // Should exclude shared directory from auto-routing
          expect(umircContent).toMatch(/\/\\\/shared\\\//);

          return true;
        }),
        { numRuns: 100 },
      );
    });

    test('app routes should use proper base paths', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
          // Check app-a main.tsx for proper basename
          const appMainPath = path.join(
            process.cwd(),
            'src/apps/app-a/main.tsx',
          );
          expect(fs.existsSync(appMainPath)).toBe(true);

          const appMainContent = fs.readFileSync(appMainPath, 'utf-8');

          // Should have BrowserRouter with correct basename
          expect(appMainContent).toMatch(/basename\s*=\s*['"]\/app-a['"]/);

          return true;
        }),
        { numRuns: 100 },
      );
    });

    test('app routes should be properly organized in routes.tsx', () => {
      fc.assert(
        fc.property(fc.constant(true), () => {
          // Check app-a routes.tsx for proper route organization
          const appRoutesPath = path.join(
            process.cwd(),
            'src/apps/app-a/routes.tsx',
          );
          expect(fs.existsSync(appRoutesPath)).toBe(true);

          const appRoutesContent = fs.readFileSync(appRoutesPath, 'utf-8');

          // Should export routes configuration
          expect(appRoutesContent).toMatch(/export\s+const\s+routes/);

          // Should export AppRoutes component
          expect(appRoutesContent).toMatch(/export\s+function\s+AppRoutes/);

          // Should use React Router Routes and Route components
          expect(appRoutesContent).toMatch(/Routes/);
          expect(appRoutesContent).toMatch(/Route/);

          return true;
        }),
        { numRuns: 100 },
      );
    });
  });
});
