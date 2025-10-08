// Branding configuration for H2O Warehouse
// Built by CODEFORGE 3D
export const branding = {
  companyName: 'H2O Warehouse',
  appName: 'H2O Warehouse Staff Portal',
  logoUrl: '/logo.png',
  faviconUrl: '/logo.png',
  primaryColor: '#0094da',
  accentColor: '#a6ce39',
  supportEmail: 'sales@h2owarehouse.com.au',
  companyWebsite: 'https://h2owarehouse.com.au',
  developer: 'CODEFORGE 3D'
}

// Helper function to get logo URL
export const getLogoUrl = () => {
  // Try local logo first, fallback to placeholder
  return branding.logoUrl
}
