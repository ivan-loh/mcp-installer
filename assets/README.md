# Assets Directory

This directory should contain the application icon and other assets.

## Required Files

- `icon.png`: Application icon (recommended size: 512x512 or 1024x1024)

## Icon Guidelines

For best results across all platforms:
- Use a square PNG image
- Recommended size: 512x512 or 1024x1024 pixels
- Use transparency for non-square designs
- electron-builder will automatically generate platform-specific icons

## Platform-Specific Icons

electron-builder will generate:
- **macOS**: .icns file for the app bundle
- **Windows**: .ico file for the executable
- **Linux**: PNG icons in various sizes

You can also provide platform-specific icons by adding:
- `icon.icns` for macOS
- `icon.ico` for Windows
- `icon.png` for Linux

## Creating an Icon

If you need to create an icon, you can:
1. Design your icon in any graphics software
2. Export as PNG with transparency
3. Save to this directory as `icon.png`

Or use online tools:
- https://www.favicon-generator.org/
- https://realfavicongenerator.net/
- https://icon.kitchen/
