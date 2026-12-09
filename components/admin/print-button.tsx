'use client'

import { Button } from '@/components/ui/button'

export function PrintButton() {
  return (
    <Button variant="dark" size="sm" onClick={() => window.print()}>
      In phiếu
    </Button>
  )
}
