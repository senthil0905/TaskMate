/**
 * Icon Generator for TaskMate Desktop App
 * 
 * Run this after placing a 512x512 PNG at assets/icon.png
 * Generates: icon.ico (Windows), icon.icns (macOS), icon.png (Linux)
 * 
 * Usage: node generate-icons.js
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ASSETS_DIR = path.join(__dirname, 'assets');
const SOURCE_PNG = path.join(ASSETS_DIR, 'icon.png');

console.log('🎨 TaskMate Icon Generator');
console.log('==========================\n');

if (!fs.existsSync(SOURCE_PNG)) {
  console.error('❌ Source icon not found:', SOURCE_PNG);
  console.log('\nPlease place a 512x512 PNG file at: assets/icon.png');
  process.exit(1);
}

console.log('✅ Source icon found:', SOURCE_PNG);

// Check for ImageMagick (required for conversion)
try {
  execSync('magick -version', { stdio: 'ignore' });
  console.log('✅ ImageMagick found');
} catch {
  console.log('⚠️  ImageMagick not found. Install from: https://imagemagick.org/');
  console.log('   Or use online converters:');
  console.log('   - ICO: https://icoconvert.com/');
  console.log('   - ICNS: https://iconverticons.com/online/');
  process.exit(0);
}

// Generate Windows ICO (multiple sizes)
console.log('\n📦 Generating Windows icon (icon.ico)...');
try {
  const icoPath = path.join(ASSETS_DIR, 'icon.ico');
  execSync(`magick "${SOURCE_PNG}" -define icon:auto-resize=256,128,64,48,32,16 "${icoPath}"`, { stdio: 'inherit' });
  console.log('✅ Created:', icoPath);
} catch (err) {
  console.error('❌ Failed to generate ICO:', err.message);
}

// Generate macOS ICNS
console.log('\n🍎 Generating macOS icon (icon.icns)...');
try {
  const iconsetDir = path.join(ASSETS_DIR, 'icon.iconset');
  if (!fs.existsSync(iconsetDir)) fs.mkdirSync(iconsetDir);

  // Required sizes for macOS
  const sizes = [
    { name: 'icon_16x16.png', size: 16 },
    { name: 'icon_16x16@2x.png', size: 32 },
    { name: 'icon_32x32.png', size: 32 },
    { name: 'icon_32x32@2x.png', size: 64 },
    { name: 'icon_128x128.png', size: 128 },
    { name: 'icon_128x128@2x.png', size: 256 },
    { name: 'icon_256x256.png', size: 256 },
    { name: 'icon_256x256@2x.png', size: 512 },
    { name: 'icon_512x512.png', size: 512 },
    { name: 'icon_512x512@2x.png', size: 1024 }
  ];

  for (const { name, size } of sizes) {
    const outPath = path.join(iconsetDir, name);
    execSync(`magick "${SOURCE_PNG}" -resize ${size}x${size} "${outPath}"`, { stdio: 'ignore' });
  }

  const icnsPath = path.join(ASSETS_DIR, 'icon.icns');
  execSync(`iconutil -c icns "${iconsetDir}" -o "${icnsPath}"`, { stdio: 'inherit' });
  
  // Cleanup
  fs.rmSync(iconsetDir, { recursive: true });
  
  console.log('✅ Created:', icnsPath);
} catch (err) {
  console.error('❌ Failed to generate ICNS:', err.message);
  console.log('   Note: iconutil is macOS-only. On other platforms, use online converter.');
}

// Copy PNG for Linux
console.log('\n🐧 Copying PNG for Linux...');
try {
  const linuxPng = path.join(ASSETS_DIR, 'icon.png');
  // Already exists as source
  console.log('✅ Linux icon ready:', linuxPng);
} catch (err) {
  console.error('❌ Failed:', err.message);
}

console.log('\n🎉 Icon generation complete!');
console.log('\nGenerated files:');
console.log('  - assets/icon.ico (Windows)');
console.log('  - assets/icon.icns (macOS)');
console.log('  - assets/icon.png (Linux)');
console.log('\nYou can now run: npm run build');