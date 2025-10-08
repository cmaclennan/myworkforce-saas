import { registerSW } from 'virtual:pwa-register'

export function registerServiceWorker() {
  const updateSW = registerSW({
    onNeedRefresh() {
      // Show a notification that a new version is available
      if (confirm('New version available! Click OK to update.')) {
        updateSW(true)
      }
    },
    onOfflineReady() {
      console.log('App ready to work offline')
    },
  })
}

// Register service worker on app load
if ('serviceWorker' in navigator) {
  registerServiceWorker()
}
