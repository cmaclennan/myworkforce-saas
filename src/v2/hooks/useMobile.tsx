import { useState, useEffect } from 'react'

export function useMobile() {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      // Check if it's a mobile device
      const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
      
      // Check if it's a small screen
      const isSmallScreen = window.innerWidth < 768
      
      // Check if it's in standalone mode (PWA)
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches
      
      setIsMobile(isMobileDevice || isSmallScreen || isStandalone)
    }

    checkMobile()
    window.addEventListener('resize', checkMobile)
    
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  return isMobile
}
