# Mobile/PWA Testing Guide

## Local Testing Methods

### 1. Browser Dev Tools (Recommended)
**Chrome DevTools:**
1. Open Chrome and go to `http://localhost:3000`
2. Press `F12` or `Ctrl+Shift+I` to open DevTools
3. Click the **device toggle** icon (📱) or press `Ctrl+Shift+M`
4. Select a mobile device (iPhone, Android, etc.)
5. Refresh the page to see mobile layout

**Firefox DevTools:**
1. Open Firefox and go to `http://localhost:3000`
2. Press `F12` to open DevTools
3. Click the **responsive design mode** icon
4. Select a mobile device preset

### 2. Network Testing
**Test on Same Network:**
1. Find your computer's IP address:
   ```bash
   # Windows
   ipconfig
   
   # Mac/Linux
   ifconfig
   ```
2. On your phone, go to `http://YOUR_IP:3000`
3. Make sure both devices are on the same WiFi network

### 3. PWA Testing in DevTools
**Service Worker Testing:**
1. Open DevTools → Application tab
2. Check "Service Workers" section
3. Verify service worker is registered
4. Test "Offline" mode

**PWA Install Testing:**
1. In DevTools, go to Application → Manifest
2. Check manifest is valid
3. Test "Add to Home Screen" simulation

### 4. Mobile-Specific Testing
**Touch Events:**
- Test touch interactions in DevTools
- Verify button sizes are touch-friendly
- Check swipe gestures work

**Viewport Testing:**
- Test different screen sizes
- Verify responsive breakpoints
- Check portrait/landscape modes

## Troubleshooting Blank Screen

### Common Causes:
1. **JavaScript Errors**
   - Check browser console for errors
   - Look for import/export issues
   - Verify all dependencies are loaded

2. **Network Issues**
   - Check if localhost is accessible
   - Verify firewall settings
   - Try different port if needed

3. **PWA Configuration**
   - Check service worker registration
   - Verify manifest.json is valid
   - Test HTTPS requirement (PWA needs HTTPS)

### Debug Steps:
1. **Check Console Errors**
   ```javascript
   // Add to main.jsx for debugging
   console.log('App starting...')
   ```

2. **Test Basic Functionality**
   - Try accessing without PWA features first
   - Disable service worker temporarily
   - Test with simple HTML page

3. **Network Debugging**
   - Check Network tab in DevTools
   - Look for failed requests
   - Verify all assets load correctly

## Quick Fixes

### Enable HTTPS for PWA Testing
```bash
# Install mkcert for local HTTPS
npm install -g mkcert
mkcert -install
mkcert localhost
```

### Test PWA Features
1. **Install Prompt Test**
   - Should appear on Time Clock and References pages
   - Check browser supports PWA installation

2. **Offline Testing**
   - Go offline in DevTools
   - Test if cached resources load
   - Verify service worker handles requests

3. **Mobile Navigation**
   - Test hamburger menu
   - Verify touch targets are large enough
   - Check slide-out navigation works

## Production Testing

### Before Deploying:
1. Test all mobile breakpoints
2. Verify PWA install works
3. Check offline functionality
4. Test on actual devices

### After Deploying:
1. Test PWA installation on real devices
2. Verify HTTPS works correctly
3. Check service worker updates
4. Test offline capabilities

## Useful Commands

```bash
# Start dev server with network access
npm run dev -- --host

# Build and preview
npm run build
npm run preview

# Check PWA build
npm run build
# Check dist/ folder for PWA files
```
