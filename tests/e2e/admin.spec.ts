import { expect, test } from '@playwright/test'
import { ADMIN, addToCart, checkoutCod, CUSTOMER, login, randomPhone } from './helpers'

test('khách thường không vào được /admin', async ({ page }) => {
  await page.goto('/admin')
  await expect(page).toHaveURL(/\/login\?next=(%2F|\/)admin/)
  await login(page, CUSTOMER, '/account')
  await page.goto('/admin')
  await expect(page).toHaveURL(/\/login\?next=(%2F|\/)admin/)
})

test('nhân viên xử lý đơn COD đến khi giao xong', async ({ page, browser }) => {
  const guest = await browser.newPage()
  await addToCart(guest, '/card/sv08-076-latios')
  const code = await checkoutCod(guest, randomPhone())
  await guest.close()

  await login(page, ADMIN, '/admin')
  await expect(page.getByText('Doanh thu 14 ngày')).toBeVisible()
  await page.goto(`/admin/orders?status=open&q=${code}`)
  await page.getByRole('link', { name: code }).click()

  await page.getByRole('button', { name: 'Chuyển sang “Đang đóng gói”' }).click()
  await expect(page.getByRole('button', { name: 'Chuyển sang “Đang giao”' })).toBeVisible()
  await page.locator('input[name=tracking_code]').fill(`TEST${Date.now()}`)
  await page.getByRole('button', { name: 'Lưu mã vận đơn' }).click()
  await expect(page.getByText('Đã lưu mã vận đơn')).toBeVisible()
  await page.getByRole('button', { name: 'Chuyển sang “Đang giao”' }).click()
  await page.getByRole('button', { name: 'Chuyển sang “Đã giao”' }).click()
  await expect(page.getByText('Đã giao', { exact: true }).first()).toBeVisible()
  await expect(page.getByRole('button', { name: /Chuyển sang/ })).toHaveCount(0)
})
