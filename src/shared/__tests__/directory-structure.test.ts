import * as fc from 'fast-check';
import * as fs from 'fs';
import * as path from 'path';

function getAllTsFiles(dir: string): string[] {
  const files: string[] = [];

  function traverse(currentDir: string) {
    const entries = fs.readdirSync(currentDir);

    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry);
      const stat = fs.statSync(fullPath);

      if (stat.isDirectory()) {
        traverse(fullPath);
      } else if (entry.endsWith('.ts') || entry.endsWith('.tsx')) {
        files.push(fullPath);
      }
    }
  }

  traverse(dir);
  return files;
}

// Feature: multi-app-monorepo, Property 1: Directory Structure Compliance
describe('Directory Structure Compliance', () => {
  const srcPath = path.join(__dirname, '../../');
  const sharedPath = path.join(srcPath, 'shared');

  test('Property 1: Directory Structure Compliance - shared directory structure should conform to specification', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        // Verify src/shared/ exists
        expect(fs.existsSync(sharedPath)).toBe(true);
        expect(fs.statSync(sharedPath).isDirectory()).toBe(true);

        // Verify required subdirectories exist
        const requiredSubdirs = ['auth', 'http', 'ui', 'utils'];
        for (const subdir of requiredSubdirs) {
          const subdirPath = path.join(sharedPath, subdir);
          expect(fs.existsSync(subdirPath)).toBe(true);
          expect(fs.statSync(subdirPath).isDirectory()).toBe(true);
        }

        // Verify auth directory contains required files
        const authPath = path.join(sharedPath, 'auth');
        const requiredAuthFiles = [
          'index.ts',
          'auth.types.ts',
          'token.store.ts',
          'auth.api.ts',
          'auth.guard.tsx',
        ];

        for (const file of requiredAuthFiles) {
          const filePath = path.join(authPath, file);
          expect(fs.existsSync(filePath)).toBe(true);
          expect(fs.statSync(filePath).isFile()).toBe(true);
        }

        // Verify http directory contains required files
        const httpPath = path.join(sharedPath, 'http');
        const requiredHttpFiles = ['index.ts', 'client.ts'];

        for (const file of requiredHttpFiles) {
          const filePath = path.join(httpPath, file);
          expect(fs.existsSync(filePath)).toBe(true);
          expect(fs.statSync(filePath).isFile()).toBe(true);
        }

        // Verify ui and utils directories have index files
        const uiIndexPath = path.join(sharedPath, 'ui', 'index.ts');
        const utilsIndexPath = path.join(sharedPath, 'utils', 'index.ts');

        expect(fs.existsSync(uiIndexPath)).toBe(true);
        expect(fs.existsSync(utilsIndexPath)).toBe(true);

        // Verify main shared index.ts exists
        const mainIndexPath = path.join(sharedPath, 'index.ts');
        expect(fs.existsSync(mainIndexPath)).toBe(true);
        expect(fs.statSync(mainIndexPath).isFile()).toBe(true);

        return true;
      }),
      { numRuns: 100 },
    );
  });

  test('Property 1: Directory Structure Compliance - shared code should only contain infrastructure concerns', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        // Read all TypeScript files in shared directory
        const sharedFiles = getAllTsFiles(sharedPath);

        for (const filePath of sharedFiles) {
          // Skip test files from business vocabulary check
          if (
            filePath.includes('__tests__') ||
            filePath.includes('.test.') ||
            filePath.includes('.spec.')
          ) {
            continue;
          }

          const content = fs.readFileSync(filePath, 'utf8');

          // Check that shared code doesn't contain business vocabulary
          // These are examples of business terms that shouldn't appear in shared code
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
          ];

          for (const term of businessTerms) {
            const regex = new RegExp(`\\b${term}\\b`, 'i');
            expect(content.match(regex)).toBeNull();
          }

          // Verify shared code contains only infrastructure patterns
          const infrastructurePatterns = [
            /auth|token|login|logout/i,
            /http|client|request|response/i,
            /component|ui|button|input/i,
            /util|helper|format|validate/i,
          ];

          // At least one infrastructure pattern should match for non-index files
          const infrastructureViolations: string[] = [];
          if (!filePath.endsWith('index.ts')) {
            const hasInfrastructurePattern = infrastructurePatterns.some(
              (pattern) => pattern.test(content),
            );
            if (!hasInfrastructurePattern) {
              infrastructureViolations.push(
                `${filePath}: should match infrastructure pattern`,
              );
            }
          }
          expect(infrastructureViolations).toEqual([]);
        }

        return true;
      }),
      { numRuns: 100 },
    );
  });
});
