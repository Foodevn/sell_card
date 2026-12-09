/** Nội dung chính sách mẫu: chủ shop cần đọc lại và chỉnh theo cách vận hành thực tế. */
export type Policy = {
  slug: string
  title: string
  updated: string
  sections: { heading: string; body: string[] }[]
}

export const POLICIES: Policy[] = [
  {
    slug: 'doi-tra',
    title: 'Chính sách đổi trả và hoàn tiền',
    updated: '2026-12-09',
    sections: [
      {
        heading: 'Thẻ lẻ',
        body: [
          'Mỗi thẻ được chấm tình trạng theo thang NM / LP / MP / HP / DMG trước khi đăng bán. Nếu thẻ nhận được kém hơn tình trạng ghi trên đơn, bạn được đổi thẻ khác cùng loại hoặc hoàn tiền 100%.',
          'Báo cho shop trong 48 giờ kể từ khi nhận hàng, kèm video mở gói liên tục từ lúc còn nguyên tem niêm phong.',
          'Không đổi trả vì đổi ý với thẻ lẻ đã giao đúng mô tả.',
        ],
      },
      {
        heading: 'Hàng nguyên seal (booster, box, ETB)',
        body: [
          'Chỉ đổi trả khi seal bị rách, móp nặng do vận chuyển, hoặc giao sai sản phẩm.',
          'Không đổi trả hàng đã bóc seal, và không hoàn tiền theo kết quả mở gói.',
        ],
      },
      {
        heading: 'Thẻ đã chấm điểm (PSA / BGS / CGC)',
        body: [
          'Số chứng nhận trên đơn trùng với số in trên vỏ slab. Bạn có thể tra cứu số chứng nhận trên trang của hãng chấm điểm trước khi mua.',
          'Đổi trả khi vỏ slab bị nứt vỡ do vận chuyển hoặc số chứng nhận không khớp.',
        ],
      },
      {
        heading: 'Hoàn tiền',
        body: [
          'Đơn đã thanh toán trước được hoàn về tài khoản ngân hàng hoặc ví của bạn trong 3–7 ngày làm việc kể từ khi shop xác nhận.',
          'Đơn COD chưa giao bị hủy thì không phát sinh phí.',
        ],
      },
    ],
  },
  {
    slug: 'van-chuyen',
    title: 'Chính sách vận chuyển và đóng gói',
    updated: '2026-12-09',
    sections: [
      {
        heading: 'Đơn vị vận chuyển và phí',
        body: [
          'Shop giao qua Giao Hàng Nhanh (GHN). Phí vận chuyển tính theo địa chỉ và khối lượng, hiển thị trước khi bạn đặt hàng.',
          'Thời gian giao dự kiến: nội thành 1–2 ngày, liên tỉnh 2–5 ngày.',
        ],
      },
      {
        heading: 'Đóng gói',
        body: [
          'Thẻ lẻ: sleeve mềm + toploader hoặc card saver, kẹp giữa hai tấm bìa cứng, bọc chống nước.',
          'Thẻ giá trị cao và slab: hộp cứng, chèn xốp, có bảo hiểm hàng hóa theo giá trị đơn.',
          'Hàng nguyên seal: hộp carton, chèn chống va đập ở các góc.',
        ],
      },
      {
        heading: 'Theo dõi đơn',
        body: [
          'Mã vận đơn hiển thị trong trang Đơn hàng của tài khoản, hoặc tra cứu bằng mã đơn và số điện thoại tại trang Tra cứu đơn hàng.',
        ],
      },
    ],
  },
  {
    slug: 'thanh-toan',
    title: 'Hướng dẫn thanh toán',
    updated: '2026-12-09',
    sections: [
      {
        heading: 'Thanh toán khi nhận hàng (COD)',
        body: [
          'Bạn trả tiền mặt cho nhân viên giao hàng. Shop có thể gọi xác nhận trước khi gửi với đơn giá trị lớn.',
        ],
      },
      {
        heading: 'Chuyển khoản VietQR',
        body: [
          'Quét mã QR bằng app ngân hàng: số tiền và nội dung chuyển khoản đã điền sẵn, vui lòng không sửa nội dung (mã đơn).',
          'Đơn được giữ 30 phút. Shop xác nhận khi nhận được tiền và cập nhật trạng thái đơn.',
        ],
      },
      {
        heading: 'VNPay',
        body: [
          'Thanh toán bằng thẻ ATM nội địa, thẻ quốc tế hoặc QR qua cổng VNPay. Đơn tự chuyển sang Đã thanh toán khi VNPay báo thành công.',
          'Shop không lưu thông tin thẻ của bạn.',
        ],
      },
    ],
  },
  {
    slug: 'bao-mat',
    title: 'Chính sách bảo mật thông tin',
    updated: '2026-12-09',
    sections: [
      {
        heading: 'Thông tin thu thập',
        body: [
          'Họ tên, số điện thoại, email và địa chỉ giao hàng: dùng để xử lý và giao đơn.',
          'Lịch sử đơn hàng: dùng để hỗ trợ đổi trả và chăm sóc khách hàng.',
        ],
      },
      {
        heading: 'Chia sẻ',
        body: [
          'Thông tin giao hàng được chia sẻ với đơn vị vận chuyển. Thông tin thanh toán do cổng thanh toán xử lý; shop không nhận số thẻ.',
          'Shop không bán hoặc cho thuê dữ liệu cá nhân của bạn.',
        ],
      },
      {
        heading: 'Quyền của bạn',
        body: [
          'Bạn có thể xem, sửa thông tin và sổ địa chỉ trong trang Tài khoản, hoặc yêu cầu xóa tài khoản bằng cách liên hệ shop.',
        ],
      },
    ],
  },
]

export const getPolicy = (slug: string) => POLICIES.find((p) => p.slug === slug)
