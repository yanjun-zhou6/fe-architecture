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
        // Skip node_modules and .git directories
        if (
          entry !== 'node_modules' &&
          entry !== '.git' &&
          !entry.startsWith('.')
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

// Feature: multi-app-monorepo, Property 1: Directory Structure Compliance
// Feature: multi-app-monorepo, Property 3: App Independence
// Feature: multi-app-monorepo, Property 5: Shared Code Purity

describe('App Structure and Isolation Properties', () => {
  const srcPath = path.join(__dirname, '../../../');
  const appsPath = path.join(srcPath, 'apps');
  const appAPath = path.join(appsPath, 'app-a');
  const sharedPath = path.join(srcPath, 'shared');

  test('Property 1: Directory Structure Compliance - app-a should conform to specified layout', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        // Verify src/apps/app-a/ exists
        expect(fs.existsSync(appAPath)).toBe(true);
        expect(fs.statSync(appAPath).isDirectory()).toBe(true);

        // Verify required files exist
        const requiredFiles = ['main.tsx', 'app.ts', 'routes.tsx'];
        for (const file of requiredFiles) {
          const filePath = path.join(appAPath, file);
          expect(fs.existsSync(filePath)).toBe(true);
          expect(fs.statSync(filePath).isFile()).toBe(true);
        }

        // Verify required subdirectories exist
        const requiredSubdirs = [
          'pages',
          'components',
          'layouts',
          'domain',
          'services',
        ];
        for (const subdir of requiredSubdirs) {
          const subdirPath = path.join(appAPath, subdir);
          expect(fs.existsSync(subdirPath)).toBe(true);
          expect(fs.statSync(subdirPath).isDirectory()).toBe(true);
        }

        // Verify main.tsx contains proper entry point structure
        const mainTsxPath = path.join(appAPath, 'main.tsx');
        const mainTsxContent = fs.readFileSync(mainTsxPath, 'utf8');
        expect(mainTsxContent).toContain('export default function AppMain');
        expect(mainTsxContent).toContain('Outlet');
        expect(mainTsxContent).toContain('AuthGuard');
        expect(mainTsxContent).toContain('AppLayout');

        return true;
      }),
      { numRuns: 100 },
    );
  });

  test('Property 3: App Independence - app-a should not import from other apps', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        // Get all TypeScript files in app-a
        const appAFiles = getAllTsFiles(appAPath);

        for (const filePath of appAFiles) {
          // Skip test files
          if (
            filePath.includes('__tests__') ||
            filePath.includes('.test.') ||
            filePath.includes('.spec.')
          ) {
            continue;
          }

          const content = fs.readFileSync(filePath, 'utf8');

          // Check for cross-app imports
          const importLines = content
            .split('\n')
            .filter(
              (line) =>
                line.trim().startsWith('import') && line.includes('from'),
            );

          for (const importLine of importLines) {
            // Should not import from other apps
            expect(importLine).not.toMatch(/from\s+['"].*\/apps\/(?!app-a)/);
            expect(importLine).not.toMatch(/from\s+['"]@\/apps\/(?!app-a)/);

            // Should not import from app-b, app-c, etc.
            expect(importLine).not.toMatch(/from\s+['"].*\/app-[b-z]/);
            expect(importLine).not.toMatch(/from\s+['"]@\/app-[b-z]/);
          }
        }

        return true;
      }),
      { numRuns: 100 },
    );
  });

  test('Property 5: Shared Code Purity - shared code should contain no business logic or app-specific concerns', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        // Get all TypeScript files in shared directory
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

          // Check that shared code doesn't contain business vocabulary
          const businessTerms = [
            'order',
            'product',
            'customer',
            'invoice',
            'payment',
            'booking',
            'reservation',
            'appointment',
            'campaign',
            'lead',
            'opportunity',
            'deal',
            'contract',
            'user-info',
            'table-list',
            'crud',
            'demo',
            'guide',
          ];

          for (const term of businessTerms) {
            const regex = new RegExp(`\\b${term}\\b`, 'i');
            expect(content.match(regex)).toBeNull();
          }

          // Check that shared code doesn't import app-specific modules
          const importLines = content
            .split('\n')
            .filter(
              (line) =>
                line.trim().startsWith('import') && line.includes('from'),
            );

          for (const importLine of importLines) {
            // Should not import from any app directory
            expect(importLine).not.toMatch(/from\s+['"].*\/apps\//);
            expect(importLine).not.toMatch(/from\s+['"]@\/apps\//);

            // Should not import app-specific services or pages
            expect(importLine).not.toMatch(/from\s+['"].*\/pages\//);
            expect(importLine).not.toMatch(/from\s+['"].*\/services\//);
            expect(importLine).not.toMatch(/from\s+['"]@\/pages\//);
            expect(importLine).not.toMatch(/from\s+['"]@\/services\//);
          }

          // Verify shared code contains only infrastructure patterns
          const infrastructurePatterns = [
            /auth|token|login|logout/i,
            /http|client|request|response/i,
            /component|ui|button|input/i,
            /util|helper|format|validate/i,
            /types|interface|enum/i,
          ];

          // At least one infrastructure pattern should match for non-index files
          const infrastructureViolations: string[] = [];
          if (!filePath.endsWith('index.ts') && content.trim().length > 0) {
            const hasInfrastructurePattern = infrastructurePatterns.some(
              (pattern) =>
                pattern.test(content) || pattern.test(path.basename(filePath)),
            );
            if (!hasInfrastructurePattern) {
              infrastructureViolations.push(
                `${filePath}: should match infrastructure pattern`,
              );
            }
          }
          expect(infrastructureViolations).toEqual([]);

          // Check that shared code doesn't contain React state tied to app lifecycle
          expect(content).not.toMatch(/useState.*app/i);
          expect(content).not.toMatch(/useEffect.*app/i);
          expect(content).not.toMatch(/createContext.*app/i);
          expect(content).not.toMatch(/Provider.*app/i);
        }

        return true;
      }),
      { numRuns: 100 },
    );
  });

  test('Property 3: App Independence - app-a should be removable without affecting other parts', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        // Check that no files outside app-a import from app-a
        const rootSrcFiles = getAllTsFiles(srcPath);

        for (const filePath of rootSrcFiles) {
          // Skip files within app-a itself
          if (filePath.includes('/apps/app-a/')) {
            continue;
          }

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
            // Should not import from app-a
            expect(importLine).not.toMatch(/from\s+['"].*\/apps\/app-a/);
            expect(importLine).not.toMatch(/from\s+['"]@\/apps\/app-a/);
          }
        }

        return true;
      }),
      { numRuns: 100 },
    );
  });
});
