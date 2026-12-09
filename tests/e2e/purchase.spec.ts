import { expect, test } from '@playwright/test'
import { addToCart, checkoutCod, CUSTOMER, login, randomPhone } from './helpers'

test('khách vãng lai mua COD rồi tra cứu đơn bằng số điện thoại', async ({ page, browser }) => {
  const phone = randomPhone()
  await addToCart(page, '/card/sv08-076-latios')

  await page.goto('/cart')
  await expect(page.getByText('Latios').first()).toBeVisible()
  await expect(page.getByText(/Hàng đang được giữ cho bạn trong/)).toBeVisible()

  const code = await checkoutCod(page, phone)
  expect(code).toMatch(/^CV-\d{6}-\d{5}$/)

  // Trình duyệt khác (không có phiên): cần đúng số điện thoại mới xem được đơn.
  const other = await browser.newPage()
  await other.goto(`/track?code=${code}&phone=${phone}`)
  await expect(other.getByText('Latios').first()).toBeVisible()
  await other.goto(`/track?code=${code}&phone=0900000999`)
  await expect(other.getByText(/Không tìm thấy đơn/)).toBeVisible()
  await other.close()
})

test('giỏ hàng: đổi số lượng và xóa món', async ({ page }) => {
  await addToCart(page, '/product/ultra-pro-toploader-35pt-25')
  await page.goto('/cart')
  const line = page.locator('li').filter({ hasText: 'Toploader' }).first()
  await expect(line).toBeVisible()
  await line.getByRole('button', { name: /Tăng/ }).click()
  await expect(line.getByText('2', { exact: true })).toBeVisible()
  await line.getByRole('button', { name: /Xóa/ }).click()
  await expect(page.getByText('Giỏ hàng trống')).toBeVisible()
})

test('đăng nhập giữ nguyên giỏ hàng của khách vãng lai', async ({ page }) => {
  await addToCart(page, '/card/sv08-076-latios')
  await login(page, CUSTOMER, '/cart')
  await expect(page.getByText('Latios').first()).toBeVisible()
  // Dọn giỏ để lần chạy sau không bị cộng dồn.
  await page
    .locator('li')
    .filter({ hasText: 'Latios' })
    .first()
    .getByRole('button', { name: /Xóa/ })
    .click()
  await expect(page.getByText('Giỏ hàng trống')).toBeVisible()
})

test('tìm kiếm không dấu và gõ sai vẫn ra kết quả', async ({ page }) => {
  await page.goto('/search?q=pikachuu')
  await expect(page.getByRole('link', { name: /Pikachu/ }).first()).toBeVisible()
})
