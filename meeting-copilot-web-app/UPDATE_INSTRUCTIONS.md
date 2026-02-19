# Web App Download URLs Update Instructions

## After Deployment: Update Download URLs

The web app currently uses placeholder URLs for downloads. After you deploy your backend, you need to update these URLs to point to your actual domain.

### Files to Update:

1. **`src/app/page.tsx`** (Landing page)
2. **`src/app/onboarding/page.tsx`** (Onboarding flow)

### Search and Replace:

Replace all instances of:
```
https://yourdomain.com/downloads/
```

With your actual domain:
```
https://your-actual-domain.com/downloads/
```

### Command to Update:

```bash
# Navigate to web app directory
cd cluely-web-app

# Replace the placeholder domain (replace YOUR_DOMAIN with actual domain)
find src -name "*.tsx" -exec sed -i '' 's|https://yourdomain.com|https://YOUR_DOMAIN.com|g' {} +

# Example:
find src -name "*.tsx" -exec sed -i '' 's|https://yourdomain.com|https://meetingcopilot.com|g' {} +
```

### Alternative: Manual Update

If you prefer manual updates, search for `yourdomain.com` in these files and replace with your actual domain:

- `src/app/page.tsx` - Lines with download button onClick handlers
- `src/app/onboarding/page.tsx` - Lines in handleDownloadApp function

### Download Endpoints Used:

- `https://YOUR_DOMAIN.com/downloads/latest-mac-arm64.zip`
- `https://YOUR_DOMAIN.com/downloads/latest-mac-intel.zip`
- `https://YOUR_DOMAIN.com/downloads/latest-windows.exe`
- `https://YOUR_DOMAIN.com/downloads/latest-linux.AppImage`

These URLs will work automatically once you've deployed your backend with the updated downloads controller. 