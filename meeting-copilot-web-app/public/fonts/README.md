# Fonts Directory

This directory contains custom font files for the Cluely project.

## 📁 Folder Structure

```
public/fonts/
├── README.md           # This file
├── CustomSans-Regular.woff2   # Example custom font files
├── CustomSans-Medium.woff2
├── CustomSans-Bold.woff2
└── [your-font-files]
```

## 🔤 Supported Font Formats

- **WOFF2** (recommended) - Best compression and browser support
- **WOFF** - Fallback for older browsers
- **TTF/OTF** - For development or legacy support

## 📥 Adding Custom Fonts

### 1. Place Font Files
Add your font files to this directory following this naming convention:
```
FontFamily-Weight.woff2
FontFamily-WeightStyle.woff2

Examples:
- Inter-Regular.woff2
- Inter-Bold.woff2
- Inter-BoldItalic.woff2
```

### 2. Update Font Configuration
Edit `src/shared/styles/fonts/index.ts` to include your fonts:

```typescript
export const customFont = localFont({
  src: [
    {
      path: '../../../../public/fonts/YourFont-Regular.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../../../public/fonts/YourFont-Bold.woff2',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-your-font',
  display: 'swap',
});
```

### 3. Add to CSS Variables
Update `src/app/globals.css` to include your font in the CSS variables:

```css
:root {
  --font-custom: var(--font-your-font), sans-serif;
}

@theme {
  --font-family-custom: var(--font-custom);
}
```

### 4. Use in Components
Use your custom fonts in components:

```tsx
// Using CSS class
<div className="font-[family-name:var(--font-your-font)]">
  Your text here
</div>

// Or using Tailwind utility (after adding to theme)
<div className="font-custom">
  Your text here
</div>
```

## 🎯 Best Practices

### Performance
- Use WOFF2 format for best compression
- Include `display: 'swap'` for better loading performance
- Limit font weights to only what you need

### Naming
- Use consistent naming: `FontName-Weight[Style].woff2`
- Avoid spaces in file names
- Use descriptive variable names

### Mobile-First
- Test fonts on mobile devices
- Ensure readability at small sizes
- Consider font loading impact on mobile connections

## 🚀 Quick Start Example

1. Download your font files (e.g., from Google Fonts)
2. Convert to WOFF2 if needed
3. Place in this directory
4. Update the font configuration
5. Use in your components

## 📚 Resources

- [Next.js Font Optimization](https://nextjs.org/docs/app/building-your-application/optimizing/fonts)
- [Font Squirrel Web Font Generator](https://www.fontsquirrel.com/tools/webfont-generator)
- [Google Fonts](https://fonts.google.com/) 