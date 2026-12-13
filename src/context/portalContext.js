import { createContext, useContext } from 'react'

export const PortalContext = createContext(null)

export function usePortal() {
  const ctx = useContext(PortalContext)
  if (!ctx) {
    throw new Error('usePortal must be used inside PortalProvider')
  }
  return ctx
}
