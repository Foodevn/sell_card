import type { SortOption } from "@/constants/catalog";
import type { PaymentMethodId, ShippingMethodId } from "@/constants/checkout";
import type { OrderProgressStep, OrderStatus, PaymentStatus } from "@/constants/orders";
import type { CardFinish, CardLanguage, ProductType } from "@/constants/products";
import { SITE } from "@/constants/site";

import type { Locale } from "../config";
import { createFormat } from "../format";

// Câu chữ tiếng Việt của cửa hàng và phần dùng chung với trang quản trị. Bản tiếng Anh (en/shop.ts) phải có đủ
// từng mục như file này, thiếu mục nào TypeScript báo lỗi mục đó.
// Câu có số liệu thì viết thành hàm. Tên riêng (Pokémon, GHN, Near Mint...) giống nhau ở mọi ngôn ngữ nên nằm trong constants/.

export const shop = {
  locale: "vi" as Locale,
  format: createFormat("vi"),

  // ---- Nhãn dùng chung

  productTypes: {
    single: "Thẻ lẻ",
    sealed: "Hàng nguyên seal",
    graded: "Thẻ đã chấm điểm",
    accessory: "Phụ kiện",
  } satisfies Record<ProductType, string>,
  /** Bản ngắn cho menu trên header. */
  productTypesShort: {
    single: "Thẻ lẻ",
    sealed: "Hàng seal",
    graded: "Thẻ grade",
    accessory: "Phụ kiện",
  } satisfies Record<ProductType, string>,
  /**
   * Tên loại sản phẩm (bảng product_types) theo mã. Tên trong database là tiếng Việt nên ở đây để trống;
   * bản tiếng Anh ghi những tên cần dịch. Mã không có ở đây thì hiện tên trong database.
   */
  productTypeNames: {} as Record<string, string>,
  cardLanguages: { EN: "Tiếng Anh", JP: "Tiếng Nhật", VN: "Tiếng Việt", CN: "Tiếng Trung" } satisfies Record<CardLanguage, string>,
  cardFinishes: { normal: "Thường", holo: "Holo", "reverse-holo": "Reverse holo" } satisfies Record<CardFinish, string>,
  catalogSorts: {
    featured: "Nổi bật",
    newest: "Mới về",
    "price-asc": "Giá thấp đến cao",
    "price-desc": "Giá cao đến thấp",
  } satisfies Record<SortOption, string>,
  stock: { in: "Còn hàng", low: "Sắp hết", out: "Hết hàng" },
  shippingEta: { ghn: "1–2 ngày", ghtk: "2–3 ngày", "viettel-post": "2–4 ngày" } satisfies Record<ShippingMethodId, string>,
  paymentMethods: {
    cod: "Thanh toán khi nhận hàng (COD)",
    vietqr: "Chuyển khoản VietQR",
    vnpay: "VNPay",
    momo: "Ví MoMo",
    zalopay: "ZaloPay",
  } satisfies Record<PaymentMethodId, string>,
  orderStatuses: {
    pending: "Chờ xác nhận",
    packing: "Đang đóng gói",
    shipping: "Đang giao",
    delivered: "Đã giao",
    cancelled: "Đã hủy",
    returned: "Hoàn trả",
  } satisfies Record<OrderStatus, string>,
  orderProgress: {
    pending: "Đã đặt hàng",
    packing: "Đang đóng gói",
    shipping: "Đang giao",
    delivered: "Đã giao",
  } satisfies Record<OrderProgressStep, string>,
  paymentStatuses: { unpaid: "Chưa thanh toán", paid: "Đã thanh toán", refunded: "Đã hoàn tiền" } satisfies Record<PaymentStatus, string>,

  // ---- Dùng ở nhiều trang

  common: {
    home: "Trang chủ",
    products: "Sản phẩm",
    breadcrumb: "Đường dẫn",
    skipToContent: "Bỏ qua đến nội dung",
    productCount: (count: number) => `${count} sản phẩm`,
    /** Số món trong giỏ / trong đơn. */
    itemCount: (count: number) => `${count} sản phẩm`,
    noProducts: "Chưa có sản phẩm nào.",
    viewProducts: "Xem sản phẩm",
    viewAllProducts: "Xem tất cả sản phẩm",
    loadingOrder: "Đang tải đơn hàng…",
    trackOrder: "Tra cứu đơn hàng",
    continueShopping: "Tiếp tục mua sắm",
    myOrders: "Đơn của tôi",
    preorder: "Đặt trước",
    preorderOn: (date: string) => `Đặt trước · ${date}`,
    releasedOn: (date: string) => `Phát hành ${date}`,
    /** Nhãn nhỏ góc ảnh; `date` chỉ có ngày và tháng. */
    preorderBadge: (date: string) => `Pre-order ${date}`,
    maxPerOrder: (max: number) => `Tối đa ${max} mỗi đơn`,
    phone: "Số điện thoại",
    fullName: "Họ tên",
    password: "Mật khẩu",
    signIn: "Đăng nhập",
    signOut: "Đăng xuất",
  },
  pagination: { label: "Phân trang", previous: "Trang trước", next: "Trang sau", page: "Trang" },
  copy: { copy: "Chép", copied: "Đã chép", orderCode: "mã đơn", trackingNumber: "mã vận đơn" },
  languageSwitch: "Ngôn ngữ",
  validation: {
    phone: "Số điện thoại gồm 10 số, bắt đầu bằng 03, 05, 07, 08 hoặc 09.",
    email: "Email chưa đúng dạng, ví dụ: ten@gmail.com.",
    orderCode: "Mã đơn có dạng CV261209-042.",
  },
  notFound: {
    title: "Không tìm thấy trang hoặc sản phẩm này.",
    text: "Sản phẩm có thể đã bán hết và được gỡ. Thử tìm theo tên thẻ hoặc xem danh mục.",
  },

  // ---- Tiêu đề, mô tả trang (thẻ <title>, kết quả tìm kiếm)

  meta: {
    siteTitle: `${SITE.name} · Shop thẻ bài sưu tầm`,
    siteDescription: "Shop thẻ bài sưu tầm: Pokémon, One Piece, Yu-Gi-Oh!, Magic. Thẻ lẻ, hàng nguyên seal, thẻ đã chấm điểm.",
    catalogDescription:
      "Thẻ lẻ, hàng nguyên seal, thẻ đã chấm điểm và phụ kiện. Lọc theo game, set, tình trạng, ngôn ngữ, giá.",
    pageNotFound: "Không tìm thấy trang",
    cardNotFound: "Không tìm thấy sản phẩm",
    cardDescription: (name: string, set: string, price: string) => `${name} (${set}). Giá từ ${price}.`,
    trackDescription: "Xem tình trạng đơn, mã vận đơn và lịch sử giao hàng bằng mã đơn và số điện thoại.",
  },

  // ---- Header, footer

  header: {
    logo: `${SITE.name}, về trang chủ`,
    categories: "Danh mục",
    searchLabel: "Tìm thẻ",
    searchPlaceholder: "Tìm tên thẻ, mã set…",
    searching: "Đang tìm…",
    noResults: (keyword: string) => `Không có kết quả cho “${keyword}”.`,
    suggestions: (keyword: string) => `Gợi ý cho “${keyword}”`,
    allResults: "Xem tất cả kết quả",
    searchFailed: "Không tải được gợi ý. Bấm Enter để tìm trên trang danh mục.",
    account: "Tài khoản",
    accountOf: (name: string) => `Tài khoản: ${name}`,
    yourAccount: "Tài khoản của bạn",
    trackByCode: "Tra cứu đơn bằng mã",
    adminSite: "Trang quản trị",
    admin: "Quản trị",
    cart: "Giỏ",
    cartEmpty: "Giỏ hàng trống",
    cartWith: (count: number) => `Giỏ hàng, ${count} sản phẩm`,
  },
  footer: {
    shopping: "Mua hàng",
    contact: "Liên hệ",
    payment: (methods: string) => `Thanh toán: ${methods}`,
    delivery: "Giao hàng: GHN, GHTK, Viettel Post",
    packaging: "Đóng gói chống cong, có bảo hiểm cho đơn giá trị cao",
    hours: "Hỗ trợ 9:00–21:00 mỗi ngày",
    disclaimer: `${SITE.name} là shop độc lập. Pokémon, One Piece, Yu-Gi-Oh! và Magic: The Gathering là thương hiệu của các chủ sở hữu tương ứng; tên game chỉ dùng để mô tả sản phẩm. Giá và hình trên trang hiện là dữ liệu mẫu.`,
  },

  // ---- Trang chủ

  home: {
    heroTitle: "Thẻ bài sưu tầm, chụp thật từng lá.",
    heroText:
      "Pokémon, One Piece, Yu-Gi-Oh! và Magic. Mỗi tình trạng thẻ có giá riêng, hàng được đóng gói chống cong trước khi giao.",
    productTypes: "Loại sản phẩm",
    typeNotes: {
      single: "Từng lá chụp thật, ghi rõ tình trạng",
      sealed: "Booster box, ETB còn nguyên seal",
      graded: "PSA, BGS, CGC có số chứng nhận",
      accessory: "Sleeve, toploader, binder",
    } satisfies Record<ProductType, string>,
    featured: "Thẻ nổi bật tuần này",
    viewCard: "Xem chi tiết thẻ",
    chooseGame: "Chọn game",
    allGames: "Tất cả game",
    highlights: "Mở bán và gợi ý",
    preorderOpen: (date: string) => `Đang nhận đặt trước · phát hành ${date}`,
    gradedCount: (count: number) => `Thẻ đã chấm điểm · ${count} lá`,
    gradedTitle: "Thẻ grade mới về",
    gradedText: (companies: string) => `${companies}: có số chứng nhận để tra cứu và ảnh chụp hai mặt slab.`,
    budgetCount: (count: number) => `Cho người chơi · ${count} lá`,
    budgetTitle: (price: string) => `Thẻ lẻ dưới ${price}`,
    budgetText: "Ráp deck nhanh, không cần mua cả hộp.",
    viewNew: "Xem hàng mới về",
    promises: "Cam kết của shop",
    realPhotos: "Ảnh chụp thật",
    realPhotosText: (price: string) => `Thẻ trên ${price} được chụp đúng lá bạn nhận.`,
    authentic: "Hàng chính hãng",
    authenticText: "Nhập từ nhà phân phối, kiểm tra từng lá trước khi bán.",
    packaging: "Đóng gói chống cong",
    packagingText: "Sleeve, toploader, hộp cứng; bảo hiểm cho đơn giá trị cao.",
    returns: "Đổi trả 7 ngày",
    returnsText: "Sai tình trạng so với mô tả thì đổi hoặc hoàn tiền.",
    countdown: (days: number, hours: number) => `Còn ${days} ngày ${hours} giờ nữa phát hành.`,
    units: { days: "ngày", hours: "giờ", minutes: "phút", seconds: "giây" },
    priceChangesSince: (month: string) => `Biến động giá từ ${month} đến nay`,
    rising: "Tăng giá mạnh",
    falling: "Đang giảm giá",
    up: "tăng",
    down: "giảm",
  },

  // ---- Danh mục

  catalog: {
    title: "Tất cả sản phẩm",
    resultsFor: (keyword: string) => `Kết quả cho “${keyword}”`,
    invalidFilter: (reason: string) => `Bộ lọc trên đường dẫn không hợp lệ (${reason}).`,
    clearAndViewAll: "Xoá bộ lọc và xem tất cả",
    list: "Danh sách sản phẩm",
    empty: "Không có sản phẩm nào khớp bộ lọc.",
    emptyHint: "Thử bỏ bớt bộ lọc, hoặc tìm bằng tên thẻ không dấu.",
    showingAll: (total: number) => `Hiện ${total} sản phẩm.`,
    showing: (first: number, last: number, total: number, page: number, pageCount: number) =>
      `Hiện ${first}–${last} trong ${total} sản phẩm (trang ${page}/${pageCount}).`,
    sampleData: "Giá và hình hiện là dữ liệu mẫu.",
    loading: "Đang tải sản phẩm…",
    filters: "Bộ lọc",
    openFilters: "Lọc",
    closeFilters: "Đóng bộ lọc",
    sort: "Sắp xếp",
    viewResults: (count: number) => `Xem ${count} kết quả`,
    productType: "Loại sản phẩm",
    game: "Game",
    condition: "Tình trạng",
    set: "Set",
    setHint: "Theo game đang lọc",
    rarity: "Độ hiếm",
    language: "Ngôn ngữ",
    showLess: "Thu gọn",
    showMore: (count: number) => `Xem thêm ${count}`,
    priceRange: "Khoảng giá (đ)",
    priceMin: "Giá từ",
    priceMax: "Giá đến",
    from: "Từ",
    to: "Đến",
    applyPrice: "Áp dụng giá",
    activeFilters: "Đang lọc theo:",
    removeFilter: (label: string) => `Bỏ lọc ${label}`,
    clearAll: "Xoá tất cả",
    priceFrom: (price: string) => `Từ ${price}`,
    priceTo: (price: string) => `Đến ${price}`,
  },

  // ---- Trang sản phẩm

  card: {
    loading: "Đang tải thông tin thẻ…",
    sealed: "Nguyên seal",
    moreConditions: (count: number) => `+${count} tình trạng`,
    realPhotos: "Ảnh chụp thật khi giao",
    rigidBox: "Hộp cứng + bảo hiểm",
    sleeve: "Sleeve + toploader",
    returns: "Đổi trả 7 ngày",
    priceHistory: "Lịch sử giá 6 tháng",
    specs: "Thông số",
    otherVersions: (name: string) => `Phiên bản khác của ${name}`,
    singlesInSet: (set: string) => `Thẻ lẻ trong set ${set}`,
    sameSet: (set: string) => `Cùng set ${set}`,
    viewSet: (code: string) => `Xem cả set ${code}`,

    chooseCondition: "Chọn tình trạng",
    condition: "Tình trạng",
    soldOutCondition: "Hết hàng ở tình trạng này",
    addToCart: "Thêm vào giỏ",
    added: (name: string) => `Đã thêm ${name} vào giỏ.`,
    viewCart: "Xem giỏ hàng",
    inCart: (count: number) => `Đã có ${count} trong giỏ.`,

    enlarge: "Phóng to ảnh",
    enlargeHint: "Bấm vào ảnh để phóng to",
    chooseSide: "Chọn mặt ảnh",
    front: "Mặt trước",
    back: "Mặt sau",
    enlarged: (name: string) => `Ảnh phóng to: ${name}`,
    frontOf: (name: string) => `${name} · mặt trước`,
    backOf: (name: string) => `${name} · mặt sau`,
    backLabel: "(mặt sau)",
    close: "Đóng",

    allGames: "Dùng chung mọi game",
    type: "Loại",
    number: "Số thứ tự",
    rarity: "Độ hiếm",
    finish: "Bản in",
    edition: "Phiên bản",
    language: "Ngôn ngữ",
    grader: "Hãng chấm",
    grade: "Điểm",
    certificate: "Số chứng nhận",

    notEnoughPrices: "Chưa đủ dữ liệu giá cho sản phẩm này.",
    priceFlat: (month: string) => `Giá đi ngang từ ${month} đến nay.`,
    priceUp: (percent: number, month: string) => `Giá tăng ${percent}% từ ${month} đến nay.`,
    priceDown: (percent: number, month: string) => `Giá giảm ${percent}% từ ${month} đến nay.`,
    chart: "Biểu đồ lịch sử giá. Dùng phím mũi tên trái phải để xem từng tháng.",
    viewAsTable: "Xem dạng bảng",
    priceByMonth: "Giá theo tháng",
    month: "Tháng",
    price: "Giá",
  },

  // ---- Giỏ hàng

  cart: {
    title: "Giỏ hàng",
    opening: "Đang mở giỏ hàng…",
    empty: "Giỏ hàng đang trống.",
    emptyHint: "Thêm thẻ từ trang danh mục, giỏ được giữ lại trên trình duyệt này.",
    removed: (name: string) => `Đã xoá ${name} khỏi giỏ.`,
    undo: "Hoàn tác",
    preorderFrom: (date: string) => `Pre-order, giao từ ${date}`,
    offSale: "Đã ngừng bán. Xoá khỏi giỏ để đặt các món còn lại.",
    soldOut: "Đã hết hàng. Xoá khỏi giỏ để đặt các món còn lại.",
    onlyLeft: (count: number) => `Chỉ còn ${count}. Giảm số lượng để đặt được.`,
    priceChanged: (previous: string) => `Giá vừa đổi, trước đó là ${previous}.`,
    priceEach: (price: string) => `${price} / sản phẩm`,
    quantityOf: (name: string) => `Số lượng ${name}`,
    decrease: "Giảm 1",
    increase: "Thêm 1",
    remove: "Xoá",
    summary: "Tóm tắt đơn hàng",
    subtotal: (count: number) => `Tạm tính (${count} sản phẩm)`,
    shipping: "Phí giao hàng",
    shippingLater: "Tính ở bước sau",
    total: "Tổng tạm tính",
    checkout: "Tiến hành thanh toán",
    blocked: "Có món chưa đặt được, xem ghi chú ở từng món.",
    continue: "Tiếp tục mua",
  },

  // ---- Thanh toán

  checkout: {
    title: "Thanh toán",
    nothing: "Chưa có gì để thanh toán.",
    fixErrors: (count: number) => `Cần sửa ${count} mục trước khi đặt hàng:`,
    recipient: "Người nhận",
    province: "Tỉnh / thành phố",
    address: "Địa chỉ",
    addressHint: "Số nhà, tên đường, phường / xã.",
    note: "Ghi chú cho shop (không bắt buộc)",
    delivery: "Giao hàng",
    insurance: (percent: string, threshold: string) =>
      `Bảo hiểm vận chuyển (${percent} giá trị hàng). Nên chọn với đơn từ ${threshold}.`,
    feeEstimate: "Phí giao hàng đang là phí ước tính.",
    payment: "Thanh toán",
    order: "Đơn hàng",
    preorderNote: (date: string) =>
      `Đơn có hàng đặt trước nên cả đơn giao từ ${date}. Muốn nhận hàng có sẵn trước thì đặt thành hai đơn.`,
    subtotal: "Tạm tính",
    deliveryBy: (carrier: string) => `Giao hàng (${carrier})`,
    insuranceShort: "Bảo hiểm",
    total: "Tổng thanh toán",
    placing: "Đang gửi đơn…",
    place: "Đặt hàng",
    backToCart: "Quay lại giỏ hàng",
    failed: "Chưa đặt được đơn. Thông tin bạn nhập vẫn được giữ trên form, thử lại sau ít phút.",
    offline: "Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại, thông tin bạn nhập vẫn được giữ trên form.",
    missing: {
      fullName: "Nhập họ tên người nhận.",
      phone: "Nhập số điện thoại để shipper liên hệ.",
      province: "Nhập tỉnh / thành phố.",
      address: "Nhập số nhà, đường, phường / xã.",
    },

    success: "Đặt hàng thành công",
    orderCode: "Mã đơn",
    keepCode: `Giữ mã đơn này để tra cứu hoặc khi liên hệ shop qua hotline ${SITE.hotline}.`,
    next: "Tiếp theo",
    stepConfirm: "Shop xác nhận đơn trong giờ làm việc (9:00–21:00). Trạng thái mới hiện ở trang tra cứu.",
    stepPack: "Thẻ được kiểm tra lại tình trạng, bọc sleeve, toploader và đóng hộp chống cong.",
    stepShip: (carrier: string, eta: string) => `Giao qua ${carrier}, thường ${eta}. Mã vận đơn hiện ở trang tra cứu.`,
    stepShipPreorder: (date: string, carrier: string, eta: string) =>
      `Đơn có hàng đặt trước: shop giao từ ${date}, qua ${carrier}, thường ${eta} sau khi gửi. Mã vận đơn hiện ở trang tra cứu.`,
    follow: "Theo dõi đơn hàng",
    orderWith: (count: number) => `Đơn hàng (${count} sản phẩm)`,
    orderNotFound: "Không tìm thấy đơn hàng này.",
    orderNotFoundHint: "Kiểm tra lại mã đơn, hoặc tra cứu bằng mã đơn và số điện thoại.",
  },

  // ---- Đơn hàng (tra cứu, đơn của tôi, quản trị)

  order: {
    order: "Đơn",
    placedAt: (time: string) => `Đặt lúc ${time}`,
    code: "Mã đơn",
    codeMissing: "Nhập mã đơn.",
    codeInvalid: "Mã đơn có dạng CV261209-042 (hiện sau khi đặt hàng).",
    recipientPhone: "Số điện thoại người nhận",
    recipientPhoneMissing: "Nhập số điện thoại người nhận.",
    lookup: "Tra cứu",
    lookingUp: "Đang tra cứu…",
    lookupIntro: `Nhập mã đơn (hiện sau khi đặt hàng) và số điện thoại người nhận. Cần hỗ trợ thì gọi ${SITE.hotline}.`,
    lookupFailed: "Không tra cứu được đơn.",
    lookupOffline: "Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.",
    delivery: "Giao hàng",
    payment: "Thanh toán",
    products: "Sản phẩm",
    history: "Lịch sử đơn",
    trackingNumber: "mã vận đơn",
    noTrackingNumber: "chưa có mã vận đơn",
    preorderNote: (date: string) => `Đơn có hàng đặt trước, shop giao từ ${date}.`,
    payOnDelivery: (amount: string) => `Thanh toán ${amount} cho shipper khi nhận hàng.`,
    awaitingTransfer: "Shop chưa nhận được chuyển khoản. Đơn chỉ được xử lý sau khi nhận đủ tiền.",
    subtotal: "Tạm tính",
    deliveryBy: (carrier: string) => `Giao hàng (${carrier})`,
    insurance: "Bảo hiểm vận chuyển",
    total: "Tổng cộng",
    currentStep: "(bước hiện tại)",
    futureStep: "(chưa tới)",
    /** Nối sau tên trạng thái: "Đã hủy lúc 14:05 09/12/2026". */
    at: (time: string) => `lúc ${time}`,
    /** Ghi chú lịch sử do app tự soạn, xem lib/auto-notes.ts. */
    confirmedNote: "Shop đã xác nhận đơn.",
    handedOverNote: (carrier: string, trackingNumber: string) => `Đã giao cho ${carrier}, mã vận đơn ${trackingNumber}.`,

    mineBreadcrumb: "Tài khoản / Đơn hàng",
    none: "Bạn chưa có đơn nào.",
    noneHint:
      "Đơn đặt khi đã đăng nhập sẽ hiện ở đây. Đơn đặt lúc chưa đăng nhập thì tra cứu bằng mã đơn và số điện thoại người nhận.",
    list: "Danh sách đơn hàng",
    listNote: (count: number) => `${count} đơn, mới nhất ở trên. Không thấy đơn đặt lúc chưa đăng nhập?`,
    lookupByCode: "Tra cứu bằng mã đơn",
    follow: "Theo dõi đơn",
    followOrder: (code: string) => `Theo dõi đơn ${code}`,
  },

  // ---- Tài khoản

  auth: {
    accountAt: `Tài khoản ${SITE.name}`,
    benefits: "Lợi ích khi có tài khoản",
    benefitsTitle: "Có tài khoản, bạn có thể:",
    benefitOrders: "Xem lại mọi đơn đã đặt ở một nơi",
    benefitTracking: "Theo dõi trạng thái và mã vận đơn GHN, GHTK, Viettel Post",

    signInText: "Bằng email, số điện thoại hoặc tài khoản Google, Facebook.",
    noAccount: "Chưa có tài khoản?",
    signUp: "Đăng ký",
    signInWith: "Đăng nhập bằng",
    signingIn: "Đang đăng nhập…",
    forgot: "Quên mật khẩu?",
    sendCode: "Gửi mã",
    otp: "Mã OTP",
    otpHint: (length: number) => `Bấm "Gửi mã", mã ${length} chữ số sẽ gửi qua SMS.`,
    orContinueWith: "hoặc tiếp tục với",

    createAccount: "Tạo tài khoản",
    createText: "Xem lại đơn đã đặt và theo dõi vận đơn ở một nơi.",
    hasAccount: "Đã có tài khoản?",
    phoneOptional: "Số điện thoại (không bắt buộc)",
    phoneHint: "Để shipper liên hệ khi giao hàng; đăng nhập bằng mã OTP được.",
    passwordHint: (length: number) => `Ít nhất ${length} ký tự.`,
    terms: "Tôi đồng ý với điều khoản sử dụng và chính sách bảo mật của shop.",
    marketing: "Nhận email khi mở bán set mới và hàng pre-order.",
    creating: "Đang tạo tài khoản…",
    orSignUpWith: "hoặc đăng ký nhanh với",

    forgotTitle: "Quên mật khẩu",
    forgotText: "Nhập email đã đăng ký, shop gửi link để bạn đặt mật khẩu mới.",
    usedPhone: "Đăng ký bằng số điện thoại?",
    signInWithOtp: "Đăng nhập bằng mã OTP",
    spamHint: "Không thấy email thì kiểm tra cả hộp thư Spam.",
    sending: "Đang gửi…",
    sendResetLink: "Gửi link đặt lại mật khẩu",

    resetTitle: "Đặt mật khẩu mới",
    resetText: "Chọn mật khẩu mới cho tài khoản của bạn. Sau khi lưu, bạn vẫn đang đăng nhập.",
    linkExpired: "Link hết hạn hoặc đã dùng?",
    resend: "Gửi lại link",
    checkingLink: "Đang kiểm tra link…",
    account: "Tài khoản:",
    newPassword: "Mật khẩu mới",
    confirmPassword: "Nhập lại mật khẩu mới",
    saving: "Đang lưu…",
    savePassword: "Lưu mật khẩu mới",
    passwordSaved: "Đã đặt mật khẩu mới.",
    resendReset: "Gửi lại link đặt lại mật khẩu",

    showPassword: "Hiện mật khẩu",
    hidePassword: "Ẩn mật khẩu",
    show: "Hiện",
    hide: "Ẩn",

    // Lỗi dưới từng ô
    fullNameMissing: "Nhập họ tên.",
    emailMissing: "Nhập email.",
    emailMissingReset: "Nhập email đã dùng để đăng ký.",
    passwordMissing: "Nhập mật khẩu.",
    phoneMissing: "Nhập số điện thoại.",
    otpMissing: "Nhập mã OTP trong tin nhắn.",
    otpInvalid: (length: number) => `Mã OTP gồm ${length} chữ số.`,
    passwordCreate: "Tạo mật khẩu.",
    passwordShort: (length: number) => `Mật khẩu cần ít nhất ${length} ký tự.`,
    termsMissing: "Cần đồng ý điều khoản để tạo tài khoản.",
    newPasswordMissing: "Nhập mật khẩu mới.",
    confirmMissing: "Nhập lại mật khẩu mới.",
    confirmMismatch: "Hai lần nhập không khớp.",

    // Báo kết quả
    signedIn: "Đã đăng nhập. Đang chuyển trang…",
    codeSent: (length: number, phone: string) => `Đã gửi mã ${length} chữ số tới ${phone}. Nhập mã vào ô bên dưới.`,
    accountCreated: "Đã tạo tài khoản. Đang chuyển trang…",
    confirmEmail: (email: string) =>
      `Đã tạo tài khoản. Mở email gửi tới ${email} (kiểm tra cả hộp thư Spam) và bấm link xác nhận để kích hoạt, nên mở trên chính trình duyệt này.`,
    redirecting: (provider: string) => `Đang chuyển tới ${provider}…`,
    resetSent: (email: string) =>
      `Nếu ${email} đã đăng ký, shop vừa gửi link đặt lại mật khẩu tới email này. Link chỉ dùng được một lần, nên mở trên chính trình duyệt này.`,
    passwordChanged: "Đã đặt mật khẩu mới. Lần sau đăng nhập bằng mật khẩu này.",

    // Việc chưa làm được, ghép với lý do bên dưới
    signInFailed: "Chưa đăng nhập được",
    sendCodeFailed: "Chưa gửi được mã",
    signUpFailed: "Chưa tạo được tài khoản",
    sendEmailFailed: "Chưa gửi được email",
    changePasswordFailed: "Chưa đổi được mật khẩu",
    linkFailed: "Chưa xác nhận được link",
    because: {
      network: (what: string) => `${what}: không kết nối được máy chủ đăng nhập. Kiểm tra mạng rồi thử lại.`,
      notConfigured: (what: string) =>
        `${what}: web chưa cấu hình Supabase (thiếu NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY trong .env.local). Thông tin bạn nhập vẫn được giữ trên form.`,
      unknown: (what: string) => `${what}. Thử lại sau ít phút; nếu vẫn lỗi, gọi hotline ${SITE.hotline}.`,
    },

    // Lỗi Supabase trả về
    errors: {
      emailExists: "Email này đã có tài khoản. Đăng nhập, hoặc dùng “Quên mật khẩu” nếu không nhớ mật khẩu.",
      phoneExists: "Số điện thoại này đã có tài khoản. Đăng nhập bằng mã OTP.",
      tooMany: "Bạn thử quá nhiều lần. Đợi vài phút rồi thử lại.",
      sessionExpired: "Phiên đăng nhập đã hết hạn. Đăng nhập lại (hoặc gửi lại link) rồi thử lại.",
      resetLinkInvalid:
        "Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn (mỗi link chỉ dùng được một lần). Gửi lại link ở trang Quên mật khẩu.",
      passwordLeaked: "Mật khẩu này đã từng bị lộ trong các vụ rò rỉ dữ liệu. Chọn mật khẩu khác.",
      passwordWeak: (length: number) =>
        `Mật khẩu quá yếu: cần ít nhất ${length} ký tự, nên có cả chữ hoa, chữ thường, số và ký hiệu.`,
      credentials: "Email hoặc mật khẩu không đúng.",
      emailUnconfirmed:
        "Email chưa được xác minh. Mở link trong email xác nhận (kiểm tra cả hộp thư Spam) rồi đăng nhập lại.",
      phoneUnconfirmed: "Số điện thoại chưa được xác minh. Bấm “Gửi mã” để nhận mã OTP mới.",
      samePassword: "Mật khẩu mới phải khác mật khẩu đang dùng.",
      otpExpired: "Mã OTP không đúng hoặc đã hết hạn. Bấm “Gửi mã” để nhận mã mới.",
      emailWait: (seconds: number) => `Vừa gửi email cho địa chỉ này. Đợi ${seconds} giây rồi thử lại.`,
      emailLimit: "Đã gửi quá nhiều email trong thời gian ngắn. Thử lại sau ít phút.",
      smsWait: (seconds: number) => `Vừa gửi mã tới số này. Đợi ${seconds} giây rồi bấm “Gửi mã” lại.`,
      smsLimit: "Đã gửi quá nhiều tin nhắn tới số này. Thử lại sau ít phút.",
      banned: `Tài khoản đang bị khóa. Liên hệ shop qua hotline ${SITE.hotline}.`,
      emailDisabled: "Shop đang tạm ngưng tạo tài khoản và đăng nhập bằng email. Thử cách khác hoặc gọi hotline.",
      phoneDisabled: "Đăng nhập bằng số điện thoại chưa được bật. Dùng email, Google hoặc Facebook.",
      providerDisabled: "Cách đăng nhập này chưa được shop bật. Dùng email hoặc số điện thoại.",
      smsFailed: "Không gửi được SMS tới số này. Kiểm tra lại số hoặc thử lại sau.",
      emailInvalid: "Email này không nhận được thư. Kiểm tra lại địa chỉ email.",
      emailNotAllowed: "Máy chủ chưa được phép gửi email tới địa chỉ này (Supabase cần cấu hình SMTP riêng). Liên hệ shop.",
      invalid: "Thông tin chưa đúng dạng. Kiểm tra lại email hoặc số điện thoại.",
      captcha: "Chưa qua bước kiểm tra chống spam. Tải lại trang rồi thử lại.",
    },

    // Lỗi khi mở link đăng nhập (components/auth/callback-errors.ts)
    callback: {
      expired: "Link đã hết hạn hoặc đã được dùng. Nếu bạn vừa xác minh email, hãy đăng nhập bằng email và mật khẩu.",
      reset:
        "Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn (mỗi link chỉ dùng được một lần, nên mở trên chính trình duyệt đã yêu cầu). Bấm “Quên mật khẩu?” để nhận link mới.",
      oauth:
        "Chưa đăng nhập được bằng Google / Facebook (bạn đã hủy hoặc tài khoản bị từ chối). Thử lại, hoặc đăng nhập bằng email.",
      link: "Không đăng nhập được từ link này: link đã hết hạn, đã dùng, hoặc được mở ở trình duyệt khác. Nếu bạn vừa xác minh email, hãy đăng nhập bằng email và mật khẩu.",
    },
  },
};
