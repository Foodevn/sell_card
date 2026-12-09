import type { Metadata, Viewport } from 'next'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/be-vietnam-pro/700.css'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/600.css'
import '@fontsource/silkscreen/400.css'
import './globals.css'
import { SHOP_NAME, SITE_URL } from '@/lib/env'
import { Toaster } from '@/components/ui/toaster'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SHOP_NAME} — Thẻ bài sưu tầm chính hãng`, template: `%s · ${SHOP_NAME}` },
  description:
    'Mua thẻ lẻ, hàng nguyên seal, thẻ đã chấm điểm PSA/BGS/CGC và phụ kiện cho Pokémon TCG, One Piece, Yu-Gi-Oh!, Magic. Ảnh chụp thật, đóng gói bảo vệ.',
  openGraph: { type: 'website', locale: 'vi_VN', siteName: SHOP_NAME },
}

export const viewport: Viewport = {
  themeColor: '#e9e9e9',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="vi" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        {children}
        <Toaster />
      </body>
    </html>
  )
}
