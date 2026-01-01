#!/usr/bin/env node

/**
 * Build-time validation script for multi-app monorepo architecture
 * Validates Requirements 7.1, 7.3 - folder boundaries and architectural compliance
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class ArchitectureValidator {
  constructor() {
    this.srcPath = path.resolve(process.cwd(), 'src');
    this.errors = [];
    this.warnings = [];
  }

  validate() {
    console.log('🔍 Validating multi-app monorepo architecture...\n');

    this.validateDirectoryStructure();
    this.validateCrossAppImports();
    this.validateSharedCodePurity();
    this.validateBuildConfiguration();
    this.runESLintValidation();

    this.reportResults();

    if (this.errors.length > 0) {
      process.exit(1);
    }
  }

  validateDirectoryStructure() {
    console.log('📁 Validating directory structure...');

    // Check required directories exist
    const requiredDirs = [
      'src/shared',
      'src/shared/auth',
      'src/shared/http',
      'src/shared/ui',
      'src/shared/utils',
    ];

    for (const dir of requiredDirs) {
      if (!fs.existsSync(dir)) {
        this.errors.push(`Missing required directory: ${dir}`);
      }
    }

    // Check apps directory structure
    const appsPath = path.join(this.srcPath, 'apps');
    if (fs.existsSync(appsPath)) {
      const apps = fs.readdirSync(appsPath).filter((entry) => {
        return fs.statSync(path.join(appsPath, entry)).isDirectory();
      });

      for (const app of apps) {
        this.validateAppStructure(app);
      }
    }

    console.log('✅ Directory structure validation complete\n');
  }

  validateAppStructure(appName) {
    const appPath = path.join(this.srcPath, 'apps', appName);
    const requiredFiles = ['main.tsx', 'app.ts', 'routes.tsx'];
    const requiredDirs = [
      'pages',
      'components',
      'layouts',
      'domain',
      'services',
    ];

    for (const file of requiredFiles) {
      const filePath = path.join(appPath, file);
      if (!fs.existsSync(filePath)) {
        this.errors.push(`App ${appName} missing required file: ${file}`);
      }
    }

    for (const dir of requiredDirs) {
      const dirPath = path.join(appPath, dir);
      if (!fs.existsSync(dirPath)) {
        this.errors.push(`App ${appName} missing required directory: ${dir}`);
      }
    }
  }

  validateCrossAppImports() {
    console.log('🚫 Validating cross-app import prevention...');

    const appsPath = path.join(this.srcPath, 'apps');
    if (!fs.existsSync(appsPath)) {
      return;
    }

    const apps = fs.readdirSync(appsPath).filter((entry) => {
      return fs.statSync(path.join(appsPath, entry)).isDirectory();
    });

    for (const app of apps) {
      const appPath = path.join(appsPath, app);
      const appFiles = this.getAllTsFiles(appPath);

      for (const filePath of appFiles) {
        // Skip test files
        if (this.isTestFile(filePath)) continue;

        const content = fs.readFileSync(filePath, 'utf8');
        const violations = this.findCrossAppImports(content, app, filePath);
        this.errors.push(...violations);
      }
    }

    console.log('✅ Cross-app import validation complete\n');
  }

  validateSharedCodePurity() {
    console.log('🧹 Validating shared code purity...');

    const sharedPath = path.join(this.srcPath, 'shared');
    if (!fs.existsSync(sharedPath)) {
      return;
    }

    const sharedFiles = this.getAllTsFiles(sharedPath);

    for (const filePath of sharedFiles) {
      // Skip test files
      if (this.isTestFile(filePath)) continue;

      const content = fs.readFileSync(filePath, 'utf8');
      const violations = this.findSharedCodeViolations(content, filePath);
      this.errors.push(...violations);
    }

    console.log('✅ Shared code purity validation complete\n');
  }

  validateBuildConfiguration() {
    console.log('⚙️ Validating build configuration...');

    const umircPath = path.resolve(process.cwd(), '.umirc.ts');
    if (!fs.existsSync(umircPath)) {
      this.errors.push('Missing .umirc.ts configuration file');
      return;
    }

    const umircContent = fs.readFileSync(umircPath, 'utf8');

    // Check for route configuration
    if (!umircContent.includes('routes')) {
      this.warnings.push(
        '.umirc.ts should contain route configuration for app loading',
      );
    }

    // Check for output path configuration
    if (!umircContent.includes('outputPath')) {
      this.warnings.push(
        '.umirc.ts should contain outputPath configuration for deployment isolation',
      );
    }

    console.log('✅ Build configuration validation complete\n');
  }

  runESLintValidation() {
    console.log('🔧 Running ESLint architectural validation...');

    try {
      execSync('npx eslint src/ --ext .ts,.tsx --quiet', { stdio: 'pipe' });
      console.log('✅ ESLint validation passed\n');
    } catch (error) {
      const output = error.stdout ? error.stdout.toString() : error.message;
      if (
        output.includes('Cross-app imports') ||
        output.includes('Shared code cannot import')
      ) {
        this.errors.push('ESLint found architectural violations:\n' + output);
      } else {
        this.warnings.push('ESLint found other issues (not architectural)');
      }
      console.log('⚠️ ESLint validation found issues\n');
    }
  }

  findCrossAppImports(content, currentApp, filePath) {
    const violations = [];
    const lines = content.split('\n');

    lines.forEach((line, index) => {
      if (line.trim().startsWith('import') && line.includes('from')) {
        // Check for cross-app imports
        const crossAppPatterns = [
          /from\s+['"]\.\..*\/apps\/(?!${currentApp})/,
          /from\s+['"].*\/apps\/(?!${currentApp})/,
          /from\s+['"]@\/apps\/(?!${currentApp})/,
        ];

        for (const pattern of crossAppPatterns) {
          const regex = new RegExp(
            pattern.source.replace('${currentApp}', currentApp),
          );
          if (regex.test(line)) {
            violations.push(
              `Cross-app import in ${path.relative(this.srcPath, filePath)}:${
                index + 1
              } - ${line.trim()}`,
            );
          }
        }
      }
    });

    return violations;
  }

  findSharedCodeViolations(content, filePath) {
    const violations = [];
    const lines = content.split('\n');

    lines.forEach((line, index) => {
      if (line.trim().startsWith('import') && line.includes('from')) {
        // Check for app imports in shared code
        const appImportPatterns = [
          /from\s+['"].*\/apps\//,
          /from\s+['"]@\/apps\//,
          /from\s+['"].*\/pages\//,
          /from\s+['"].*\/services\//,
          /from\s+['"].*\/domain\//,
          /from\s+['"].*\/layouts\//,
        ];

        for (const pattern of appImportPatterns) {
          if (pattern.test(line)) {
            violations.push(
              `Shared code importing app-specific code in ${path.relative(
                this.srcPath,
                filePath,
              )}:${index + 1} - ${line.trim()}`,
            );
          }
        }
      }
    });

    // Check for business vocabulary in shared code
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
      if (regex.test(content)) {
        violations.push(
          `Business vocabulary "${term}" found in shared code: ${path.relative(
            this.srcPath,
            filePath,
          )}`,
        );
      }
    }

    return violations;
  }

  getAllTsFiles(dir) {
    const files = [];

    function traverse(currentDir) {
      if (!fs.existsSync(currentDir)) return;

      const entries = fs.readdirSync(currentDir);

      for (const entry of entries) {
        const fullPath = path.join(currentDir, entry);
        if (!fs.existsSync(fullPath)) continue;

        const stat = fs.statSync(fullPath);

        if (stat.isDirectory()) {
          if (!entry.startsWith('.') && entry !== 'node_modules') {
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

  isTestFile(filePath) {
    return (
      filePath.includes('__tests__') ||
      filePath.includes('.test.') ||
      filePath.includes('.spec.')
    );
  }

  reportResults() {
    console.log('📊 Architecture Validation Results');
    console.log('================================\n');

    if (this.errors.length === 0 && this.warnings.length === 0) {
      console.log('🎉 All architectural validations passed!\n');
      return;
    }

    if (this.warnings.length > 0) {
      console.log('⚠️ Warnings:');
      this.warnings.forEach((warning) => console.log(`  - ${warning}`));
      console.log();
    }

    if (this.errors.length > 0) {
      console.log('❌ Errors:');
      this.errors.forEach((error) => console.log(`  - ${error}`));
      console.log();
      console.log(
        '❌ Architecture validation failed. Please fix the errors above.\n',
      );
    }
  }
}

// Run validation if called directly
if (require.main === module) {
  const validator = new ArchitectureValidator();
  validator.validate();
}

module.exports = ArchitectureValidator;
