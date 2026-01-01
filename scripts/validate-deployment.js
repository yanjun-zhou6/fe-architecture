#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Validating deployment independence...\n');

/**
 * Validates that each app's build output is self-contained and deployable independently
 */
function validateDeploymentIndependence() {
  const distPath = path.join(process.cwd(), 'dist');

  if (!fs.existsSync(distPath)) {
    console.error('❌ No dist directory found. Run builds first.');
    process.exit(1);
  }

  const apps = fs.readdirSync(distPath).filter((item) => {
    const itemPath = path.join(distPath, item);
    return fs.statSync(itemPath).isDirectory();
  });

  if (apps.length === 0) {
    console.error('❌ No app directories found in dist/');
    process.exit(1);
  }

  console.log(`📦 Found ${apps.length} app(s): ${apps.join(', ')}\n`);

  let allValid = true;

  for (const app of apps) {
    console.log(`🔍 Validating ${app}...`);
    const appPath = path.join(distPath, app);

    // Check for required files
    const requiredFiles = ['index.html', 'umi.js'];
    const missingFiles = requiredFiles.filter(
      (file) => !fs.existsSync(path.join(appPath, file)),
    );

    if (missingFiles.length > 0) {
      console.error(`  ❌ Missing required files: ${missingFiles.join(', ')}`);
      allValid = false;
      continue;
    }

    // Check index.html for self-contained references
    const indexPath = path.join(appPath, 'index.html');
    const indexContent = fs.readFileSync(indexPath, 'utf8');

    // Validate that all script and link references are relative or within the app
    const externalReferences = [];

    // Check for absolute paths that reference other apps
    const scriptMatches =
      indexContent.match(/<script[^>]*src="([^"]*)"[^>]*>/g) || [];
    const linkMatches =
      indexContent.match(/<link[^>]*href="([^"]*)"[^>]*>/g) || [];

    [...scriptMatches, ...linkMatches].forEach((match) => {
      const srcMatch = match.match(/(?:src|href)="([^"]*)"/);
      if (srcMatch) {
        const src = srcMatch[1];
        // Check for references to other apps
        if (
          src.includes('/app-') &&
          !src.includes(`/app-${app.replace('app-', '')}/`)
        ) {
          externalReferences.push(src);
        }
      }
    });

    if (externalReferences.length > 0) {
      console.error(
        `  ❌ Found cross-app references: ${externalReferences.join(', ')}`,
      );
      allValid = false;
    } else {
      console.log(`  ✅ ${app} is self-contained`);
    }

    // Check for asset files
    const files = fs.readdirSync(appPath);
    const jsFiles = files.filter((f) => f.endsWith('.js'));
    const cssFiles = files.filter((f) => f.endsWith('.css'));

    console.log(
      `  📄 Assets: ${jsFiles.length} JS files, ${cssFiles.length} CSS files`,
    );
  }

  console.log('\n📊 Deployment Independence Validation Results');
  console.log('==============================================');

  if (allValid) {
    console.log('✅ All apps are deployment independent');
    console.log('✅ Each app can be deployed separately');
    console.log('✅ No cross-dependencies between app outputs');
  } else {
    console.error('❌ Deployment independence validation failed');
    process.exit(1);
  }
}

/**
 * Creates deployment artifacts for each app
 */
function createDeploymentArtifacts() {
  console.log('\n📦 Creating deployment artifacts...\n');

  const distPath = path.join(process.cwd(), 'dist');
  const deployPath = path.join(process.cwd(), 'deploy');

  // Clean and create deploy directory
  if (fs.existsSync(deployPath)) {
    fs.rmSync(deployPath, { recursive: true });
  }
  fs.mkdirSync(deployPath);

  const apps = fs.readdirSync(distPath).filter((item) => {
    const itemPath = path.join(distPath, item);
    return fs.statSync(itemPath).isDirectory();
  });

  for (const app of apps) {
    const appDistPath = path.join(distPath, app);
    const appDeployPath = path.join(deployPath, `${app}-deployment`);

    // Copy app files to deployment directory
    fs.mkdirSync(appDeployPath);
    copyDirectory(appDistPath, appDeployPath);

    // Create deployment manifest
    const manifest = {
      app: app,
      version: '1.0.0',
      buildTime: new Date().toISOString(),
      files: fs.readdirSync(appDeployPath),
      entryPoint: 'index.html',
      publicPath: `/${app}/`,
    };

    fs.writeFileSync(
      path.join(appDeployPath, 'deployment-manifest.json'),
      JSON.stringify(manifest, null, 2),
    );

    console.log(`✅ Created deployment artifact for ${app}`);
    console.log(`   📁 Location: deploy/${app}-deployment/`);
    console.log(`   📄 Files: ${manifest.files.length}`);
  }
}

/**
 * Utility function to copy directory recursively
 */
function copyDirectory(src, dest) {
  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      fs.mkdirSync(destPath);
      copyDirectory(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// Run validation
validateDeploymentIndependence();
createDeploymentArtifacts();

console.log('\n🎉 Deployment validation completed successfully!');
