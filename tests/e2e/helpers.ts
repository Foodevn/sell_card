import { expect, type Page } from '@playwright/test'

export const ADMIN = { email: 'admin@cardvault.test', password: 'password123' }
export const CUSTOMER = { email: 'customer@cardvault.test', password: 'password123' }

/** Số điện thoại ngẫu nhiên để các lần chạy không đụng giới hạn mua theo SĐT. */
export const randomPhone = () => `09${String(Math.floor(Math.random() * 1e8)).padStart(8, '0')}`

export async function addToCart(page: Page, path: string) {
  await page.goto(path)
  const button = page.getByRole('button', { name: /Thêm vào giỏ/ }).first()
  await button.click()
  await expect(page.getByText(/Đã thêm vào giỏ/).first()).toBeVisible()
}

/** Khách vãng lai đặt đơn COD, trả về mã đơn. */
export async function checkoutCod(page: Page, phone: string) {
  await page.goto('/checkout')
  await page.locator('input[name=full_name]').fill('Khách Kiểm Thử')
  await page.locator('input[name=phone]').fill(phone)
  await page.locator('select[name=province_name]').selectOption('Hà Nội')
  await page.locator('input[name=ward_name]').fill('Phường Hoàn Kiếm')
  await page.locator('input[name=detail]').fill('12 Hàng Bài')
  await page.locator('input[name=payment_method][value=cod]').check()
  await page.getByRole('button', { name: /^Đặt hàng$/ }).click()
  await page.waitForURL(/\/checkout\/result\?code=/)
  await expect(page.getByText('Cảm ơn bạn đã đặt hàng!')).toBeVisible()
  return new URL(page.url()).searchParams.get('code')!
}

export async function login(
  page: Page,
  user: { email: string; password: string },
  next = '/account',
) {
  await page.goto(`/login?next=${encodeURIComponent(next)}`)
  await page.locator('input[name=email]').fill(user.email)
  await page.locator('input[name=password]').fill(user.password)
  await page.getByRole('button', { name: /^Đăng nhập$/ }).click()
  await page.waitForURL((u) => u.pathname === next)
}
