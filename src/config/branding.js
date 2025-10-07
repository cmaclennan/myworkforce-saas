// Branding configuration for H2O Warehouse
export const branding = {
  companyName: 'H2O Warehouse',
  appName: 'H2O Warehouse Staff Portal',
  logoUrl: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/user_6882e04ae87e2e9bfacd2574/348e469d7_Q3906H2O-2000x2100WarehouseSign-01.jpg',
  faviconUrl: '/favicon.ico',
  primaryColor: '#0094da',
  accentColor: '#a6ce39',
  supportEmail: 'support@h2owarehouse.com.au',
  companyWebsite: 'https://h2owarehouse.com.au'
}

// Helper function to get logo URL
export const getLogoUrl = () => {
  // Try local logo first, fallback to placeholder
  return branding.logoUrl
}
