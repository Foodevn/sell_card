import { SITE } from "@/constants/site";

import { admin } from "./admin";

// Câu lỗi tiếng Việt do server trả về: kiểm tra dữ liệu gửi lên, tham số trên URL, lỗi nghiệp vụ.
// Chỉ dùng ở server. Lấy câu qua ErrorText, xem types.ts.

export const errors = {
  format: admin.format,
  validation: admin.validation,
  orderStatuses: admin.orderStatuses,
  userRoles: admin.admin.users.roles,

  /** Gửi lên không đúng dạng (thường do gọi API sai, không phải do người dùng nhập). */
  invalidBody: "Dữ liệu gửi lên không hợp lệ.",
  saveFailed: "Chưa lưu được do lỗi máy chủ. Thử lại sau ít phút.",

  // ---- Tham số trên URL. Câu ngắn, đặt trong ngoặc: "Bộ lọc trên đường dẫn không hợp lệ (...)."

  query: {
    invalid: (field: string, value: string) => `${field} không hợp lệ: ${value}`,
    notAmount: (field: string) => `${field} phải là số nguyên không âm`,
    range: (field: string, max: number) => `${field} phải là số nguyên từ 1 đến ${max}`,
    fromOne: (field: string) => `${field} phải là số nguyên từ 1`,
    page: "trang",
    status: "trạng thái",
    payment: "thanh toán",
    shipping: "vận chuyển",
    sort: "sắp xếp",
    type: "loại",
    game: "game",
    role: "vai trò",
  },

  access: {
    signInRequired: "Bạn cần đăng nhập để làm việc này.",
    forbidden: "Tài khoản của bạn không có quyền làm việc này.",
  },

  card: { notFound: "Không tìm thấy thẻ" },

  // ---- Đặt đơn, tra cứu

  order: {
    missing: admin.checkout.missing,
    emptyCart: admin.cart.empty,
    cartInvalid: "Giỏ hàng không hợp lệ.",
    cartCheckFailed: "Chưa kiểm tra được giỏ hàng.",
    lineInvalid: "Giỏ hàng có sản phẩm không hợp lệ. Tải lại trang rồi thử lại.",
    linePriceInvalid: "Giỏ hàng có giá không hợp lệ. Tải lại trang rồi thử lại.",
    quantityRange: (max: number) => `Số lượng mỗi sản phẩm từ 1 đến ${max}.`,
    tooManyLines: (max: number) => `Mỗi đơn tối đa ${max} sản phẩm khác nhau.`,
    bodyInvalid: "Dữ liệu đặt hàng không hợp lệ.",
    tooLong: (field: string, max: number) => `${field} dài tối đa ${max} ký tự.`,
    fullName: admin.common.fullName,
    province: admin.checkout.province,
    address: admin.checkout.address,
    reason: "Lý do",
    note: "Ghi chú",
    chooseShipping: "Chọn cách giao hàng.",
    paymentUnavailable: "Shop chưa nhận cách thanh toán này. Tải lại trang rồi chọn cách khác.",

    // Tên sản phẩm để nhắc trong câu báo lỗi
    product: (name: string) => `"${name}"`,
    someProduct: "Một sản phẩm trong giỏ",
    maxEach: (product: string, max: number) => `${product}: mỗi sản phẩm đặt tối đa ${max}.`,
    quantityOf: (product: string, max: number) => `${product}: số lượng mỗi sản phẩm từ 1 đến ${max}.`,
    offSale: (product: string) => `${product} đã ngừng bán, hãy xóa khỏi giỏ.`,
    soldOut: (product: string) => `${product} vừa hết hàng, hãy xóa khỏi giỏ.`,
    onlyLeft: (product: string, count: number) => `${product} chỉ còn ${count}, hãy giảm số lượng trong giỏ.`,
    thenOrderAgain: "Rồi đặt lại.",
    priceNow: (product: string, now: string, before: string) => `${product} nay là ${now} (giỏ hàng ghi ${before})`,
    pricesChanged: (changes: string) =>
      `Giá vừa thay đổi: ${changes}. Giỏ hàng đã cập nhật giá mới, kiểm tra lại tổng tiền rồi bấm Đặt hàng.`,
    justOffSale: (product: string) => `${product} vừa ngừng bán. Xóa khỏi giỏ rồi đặt lại.`,
    justSoldOut: (product: string) =>
      `${product} vừa có người đặt trước, không còn đủ hàng. Giảm số lượng hoặc xóa khỏi giỏ rồi đặt lại.`,
    justRepriced: "Giá sản phẩm vừa thay đổi trong lúc bạn đặt. Xem lại giỏ hàng rồi đặt lại.",
    fullToday: "Hôm nay shop đã nhận đủ số đơn tối đa. Bạn đặt lại vào ngày mai, hoặc gọi hotline để được hỗ trợ.",
    rateLimited: `Có quá nhiều đơn đặt từ mạng của bạn. Thử lại sau, hoặc gọi hotline ${SITE.hotline} để shop đặt giúp.`,
    tooManyPending: `Số điện thoại này đang có 3 đơn chờ xác nhận. Đợi shop xác nhận rồi đặt tiếp, hoặc gọi hotline ${SITE.hotline}.`,
    placeFailed: "Chưa đặt được đơn do lỗi máy chủ. Thông tin bạn nhập vẫn được giữ trên form, thử lại sau ít phút.",

    lookupNotFound: "Không tìm thấy đơn khớp mã đơn và số điện thoại này.",
    lookupLimited: "Bạn tra cứu quá nhiều lần. Thử lại sau khoảng 10 phút.",
    lookupFailed: "Chưa tra cứu được đơn do lỗi máy chủ. Thử lại sau ít phút.",

    // Quản trị đơn
    notFound: (code: string) => `Không tìm thấy đơn ${code}.`,
    statusInvalid: "Trạng thái đơn không hợp lệ.",
    trackingMissing: "Nhập mã vận đơn trước khi chuyển sang đang giao.",
    trackingInvalid: "Mã vận đơn chỉ gồm chữ, số và dấu . - _, tối đa 50 ký tự.",
    cancelReasonMissing: "Nhập lý do hủy đơn.",
    returnReasonMissing: "Nhập lý do hoàn trả.",
    cannotMove: (from: string, to: string) =>
      `Đơn đang "${from}", không chuyển sang "${to}" được. Tải lại trang để xem trạng thái mới nhất.`,
    changedElsewhere: "Đơn vừa được cập nhật ở nơi khác. Tải lại trang để xem trạng thái mới nhất.",
    updateFailed: "Chưa cập nhật được đơn do lỗi máy chủ. Thử lại sau ít phút.",
    paymentStatusInvalid: "Trạng thái thanh toán chỉ nhận paid hoặc refunded.",
    cannotMarkPaid:
      "Chỉ ghi nhận đã nhận tiền cho đơn chưa thanh toán, không phải COD và chưa hủy / hoàn. Tải lại trang để xem trạng thái mới nhất.",
    cannotMarkRefunded:
      "Chỉ ghi nhận hoàn tiền cho đơn đã thanh toán và đã hủy / hoàn. Tải lại trang để xem trạng thái mới nhất.",
    paymentFailed: "Chưa lưu được thanh toán do lỗi máy chủ. Thử lại sau ít phút.",
  },

  // ---- Quản trị sản phẩm

  product: {
    required: (field: string) => `Nhập ${field}.`,
    tooLong: (field: string, max: number) => `${field} dài tối đa ${max} ký tự.`,
    fields: {
      setCode: "mã set",
      setName: "tên set",
      type: "loại sản phẩm",
      name: "tên sản phẩm",
      certificate: "số chứng nhận",
      number: "Số thứ tự",
      rarity: "Độ hiếm",
      note: "Ghi chú",
    },
    priceInvalid: "Giá bán phải là số nguyên lớn hơn 0.",
    costInvalid: "Giá vốn phải là số nguyên từ 0, hoặc để trống.",
    conditionInvalid: "Tình trạng thẻ không hợp lệ.",
    chooseGame: "Chọn game của set mới.",
    releaseDateInvalid: "Ngày phát hành không hợp lệ.",
    setInvalid: "Set không hợp lệ.",
    languageInvalid: "Ngôn ngữ không hợp lệ.",
    finishInvalid: "Kiểu in không hợp lệ.",
    chooseGrader: "Chọn hãng chấm điểm.",
    gradeInvalid: "Điểm phải từ 1 đến 10, ví dụ 10 hoặc 9.5.",
    needPrice: admin.admin.product.needPrice,
    duplicateCondition: "Mỗi tình trạng chỉ nhập một dòng.",
    stockInvalid: "Số lượng phải là số nguyên từ 0.",
    quantityInvalid: "Số lượng phải là số nguyên từ 1.",
    adjustReasonMissing: "Nhập lý do điều chỉnh kho.",
    numberMissing: "Nhập số thứ tự in trên thẻ.",
    rarityMissing: "Nhập độ hiếm.",

    typeGone: "Loại sản phẩm không còn dùng. Tải lại trang rồi chọn loại khác.",
    notFound: "Không tìm thấy sản phẩm này.",
    setNotFound: "Không tìm thấy set này.",
    categoryChanged: "Không đổi được sang nhóm khác (ví dụ thẻ lẻ thành hàng seal). Hãy thêm sản phẩm mới.",
    setExists: "Game này đã có set với mã đó. Chọn set trong danh sách.",
    chooseSet: "Chọn set của sản phẩm.",
    gradeMissing: "Nhập hãng chấm, điểm và số chứng nhận.",
    duplicate: (id: string) => `Sản phẩm này đã có (mã ${id}). Mở sản phẩm đó để thêm tình trạng hoặc nhập hàng.`,
    conditionMismatch: "Chỉ thẻ lẻ bán theo tình trạng, và mỗi dòng thẻ lẻ phải có tình trạng.",
    needActiveOption: "Sản phẩm đang bán cần ít nhất một lựa chọn đang bán. Muốn ngừng bán thì ẩn cả sản phẩm.",
    quantityRejected: "Số lượng không hợp lệ.",
    optionNotFound: "Không tìm thấy lựa chọn này. Tải lại trang rồi thử lại.",
    stockTooLow: (max: string) => `Chỉ bớt được tối đa ${max}, không tính hàng đang giữ cho đơn chờ xác nhận.`,
    slabSingle: "Mỗi số chứng nhận là một thẻ duy nhất nên tồn kho tối đa 1. Có thêm thẻ khác thì thêm sản phẩm mới.",
    databaseOutdated:
      "Database thiếu hàm hoặc kho ảnh nên chưa lưu được. Báo người quản lý web: chạy riêng phần 6 và phần 10 của sql/tcg_shop_schema.sql trong Supabase. Không chạy cả file, vì sẽ xóa hết dữ liệu shop.",

    chooseImage: "Chọn một ảnh để tải lên.",
    imageTooLarge: admin.admin.product.imageTooLarge,
    imageInvalid: "File không phải ảnh JPG, PNG hoặc WebP.",
  },

  // ---- Quản trị người dùng

  user: {
    notFound: "Không tìm thấy người dùng này.",
    oneChange: "Mỗi lần chỉ đổi vai trò hoặc khóa / mở khóa, không làm cả hai.",
    roleInvalid: (role: string) => `Vai trò không hợp lệ: ${role}.`,
    lockedInvalid: "`locked` phải là true hoặc false.",
    changeMissing: "Thiếu `role` hoặc `locked`.",
    adminOnly: "Chỉ quản trị mới đổi được vai trò người dùng.",
    ownRole: "Bạn không thể tự đổi vai trò của chính mình. Nhờ một quản trị khác làm việc này.",
    lastAdmin: (role: string) =>
      `Đây là quản trị cuối cùng, không đổi thành ${role} được. Hãy cấp quyền quản trị cho người khác trước.`,
    cannotLock: "Tài khoản của bạn không có quyền khóa / mở khóa người dùng.",
    ownLock: "Bạn không thể tự khóa hoặc mở khóa tài khoản của chính mình.",
    lockAdmin: "Nhân viên không khóa / mở khóa được tài khoản quản trị.",
    cannotReset: "Tài khoản của bạn không có quyền gửi email đặt lại mật khẩu.",
    noEmail:
      "Tài khoản này chưa có email (đăng nhập bằng mã OTP qua số điện thoại) nên không gửi được link đặt lại mật khẩu.",
    isLocked: "Tài khoản đang bị khóa: mở khóa trước rồi mới gửi email đặt lại mật khẩu.",
    emailLimited: "Vừa gửi email cho tài khoản này hoặc đã hết hạn mức gửi email. Thử lại sau ít phút.",
    roleFailed: "Không đổi được vai trò: máy chủ gặp lỗi, thử lại sau.",
    lockFailed: "Không khóa được tài khoản: máy chủ gặp lỗi, thử lại sau.",
    unlockFailed: "Không mở khóa được tài khoản: máy chủ gặp lỗi, thử lại sau.",
    resetFailed: "Không gửi được email đặt lại mật khẩu: máy chủ gặp lỗi, thử lại sau.",
  },
};
