require('dotenv').config();
const cloudinary = require('cloudinary').v2;
const connectDB = require('../src/config/db');

// Import Models
const User = require('../src/models/User');
const Category = require('../src/models/Category');
const Product = require('../src/models/Product');
const Shop = require('../src/models/Shop');
const Order = require('../src/models/Order');
const Campaign = require('../src/models/Campaign');
const Coupon = require('../src/models/Coupon');
const Cart = require('../src/models/Cart');
const Notification = require('../src/models/Notification');
const CoinTransaction = require('../src/models/CoinTransaction');
const OTP = require('../src/models/OTP');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Ảnh mẫu từ Unsplash để upload lên Cloudinary (mỗi sản phẩm 2-3 ảnh)
const productImages = [
  { slug: 'ao-thun-ute-blue',   url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80', public_id: 'uteshop/products/ao-thun-ute-blue' },
  { slug: 'ao-thun-ute-blue-2', url: 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600&q=80', public_id: 'uteshop/products/ao-thun-ute-blue-2' },
  { slug: 'ao-thun-ute-blue-3', url: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=600&q=80', public_id: 'uteshop/products/ao-thun-ute-blue-3' },
  { slug: 'ao-polo-ute',        url: 'https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=600&q=80', public_id: 'uteshop/products/ao-polo-ute' },
  { slug: 'ao-polo-ute-2',      url: 'https://images.unsplash.com/photo-1571945153237-4929e783af4a?w=600&q=80', public_id: 'uteshop/products/ao-polo-ute-2' },
  { slug: 'non-ute-classic',    url: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=600&q=80', public_id: 'uteshop/products/non-ute-classic' },
  { slug: 'non-ute-classic-2',  url: 'https://images.unsplash.com/photo-1575428652377-a2d80e2277fc?w=600&q=80', public_id: 'uteshop/products/non-ute-classic-2' },
  { slug: 'giao-trinh-triet',   url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600&q=80', public_id: 'uteshop/products/giao-trinh-triet' },
  { slug: 'giao-trinh-triet-2', url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80',   public_id: 'uteshop/products/giao-trinh-triet-2' },
  { slug: 'giao-trinh-cntt',    url: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=600&q=80', public_id: 'uteshop/products/giao-trinh-cntt' },
  { slug: 'giao-trinh-cntt-2',  url: 'https://images.unsplash.com/photo-1509966756634-9c23dd6e6815?w=600&q=80', public_id: 'uteshop/products/giao-trinh-cntt-2' },
  { slug: 'but-bi-ute',         url: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=600&q=80', public_id: 'uteshop/products/but-bi-ute' },
  { slug: 'but-bi-ute-2',       url: 'https://images.unsplash.com/photo-1596638787647-904d822d751e?w=600&q=80', public_id: 'uteshop/products/but-bi-ute-2' },
  { slug: 'vo-ghi-ute',         url: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=600&q=80', public_id: 'uteshop/products/vo-ghi-ute' },
  { slug: 'vo-ghi-ute-2',       url: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=600&q=80', public_id: 'uteshop/products/vo-ghi-ute-2' },
  { slug: 'gau-bong-ute',       url: 'https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=600&q=80',   public_id: 'uteshop/products/gau-bong-ute' },
  { slug: 'gau-bong-ute-2',     url: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=600&q=80', public_id: 'uteshop/products/gau-bong-ute-2' },
  { slug: 'moc-khoa-ute',       url: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=600&q=80', public_id: 'uteshop/products/moc-khoa-ute' },
  { slug: 'chuot-logitech',     url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=80', public_id: 'uteshop/products/chuot-logitech' },
  { slug: 'chuot-logitech-2',   url: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=600&q=80', public_id: 'uteshop/products/chuot-logitech-2' },
  { slug: 'ban-phim-co',        url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80', public_id: 'uteshop/products/ban-phim-co' },
  { slug: 'ban-phim-co-2',      url: 'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=600&q=80', public_id: 'uteshop/products/ban-phim-co-2' },
  { slug: 'tai-nghe-sony',      url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80', public_id: 'uteshop/products/tai-nghe-sony' },
  { slug: 'tai-nghe-sony-2',    url: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&q=80', public_id: 'uteshop/products/tai-nghe-sony-2' },
  { slug: 'tai-nghe-sony-3',    url: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600&q=80', public_id: 'uteshop/products/tai-nghe-sony-3' },
];



const uploadToCloudinary = async (item) => {
  try {
    console.log(`  📤 Uploading: ${item.slug}...`);
    const result = await cloudinary.uploader.upload(item.url, {
      public_id: item.public_id,
      overwrite: true,
      folder: undefined, // public_id already contains folder
      resource_type: 'image',
    });
    console.log(`  ✅ Uploaded: ${item.slug} -> ${result.secure_url}`);
    return { slug: item.slug, url: result.secure_url };
  } catch (err) {
    console.error(`  ❌ Failed to upload ${item.slug}:`, err.message);
    return { slug: item.slug, url: item.url }; // fallback to original
  }
};

const seedData = async () => {
  try {
    await connectDB();

    // Upload ảnh lên Cloudinary
    console.log('\n☁️  Uploading product images to Cloudinary...');
    const uploadedImages = {};
    for (const img of productImages) {
      const result = await uploadToCloudinary(img);
      uploadedImages[img.slug] = result.url;
    }
    console.log('\n✅ All images uploaded!\n');

    // Xóa dữ liệu cũ
    console.log('🧹 Clearing old data...');
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Shop.deleteMany({}),
      Order.deleteMany({}),
      Campaign.deleteMany({}),
      Coupon.deleteMany({}),
      Cart.deleteMany({}),
      Notification.deleteMany({}),
      CoinTransaction.deleteMany({}),
      OTP.deleteMany({})
    ]);

    // Seed Shop
    const shop = await Shop.create({
      name: 'UTEShop Official Store',
      address: '01 Võ Văn Ngân, Linh Chiểu, Thủ Đức, TP.HCM',
      phone: '02837221223',
      logo_url: 'https://ute.edu.vn/logo.png',
      description: 'Cửa hàng chính thức của trường ĐH Sư phạm Kỹ thuật TP.HCM'
    });

    // Seed Users
    const users = await User.insertMany([
      { full_name: 'Admin System', email: 'admin@uteshop.vn', password: 'password123', role: 'admin', status: 'active' },
      { full_name: 'Vendor Nguyễn Văn A', email: 'vendor@gmail.com', password: 'password123', role: 'vendor', status: 'active' },
      { full_name: 'Customer Trần Thị B', email: 'customer1@gmail.com', password: 'password123', role: 'customer', status: 'active', coin_balance: 500, addresses: [{ label: 'KTX Khu A', recipient_name: 'Trần Thị B', recipient_phone: '0901234567', street_address: 'Phòng 402, KTX Khu A' }] },
      { full_name: 'Customer Lê Văn C', email: 'customer2@gmail.com', password: 'password123', role: 'customer', status: 'active', coin_balance: 200 },
      { full_name: 'Shipper Hoàng Văn D', email: 'shipper@gmail.com', password: 'password123', role: 'shipper', status: 'active', shipper_details: { vehicle_type: 'Xe máy', license_plate: '59-X1 123.45', is_available: true } }
    ]);

    // Seed Categories
    const categories = await Category.insertMany([
      { name: 'Đồng phục', slug: 'dong-phuc', description: 'Đồ đồng phục các khoa' },
      { name: 'Sách & Giáo trình', slug: 'sach-giao-trinh', description: 'Tài liệu học tập chính quy' },
      { name: 'Văn phòng phẩm', slug: 'van-phong-pham', description: 'Bút, vở, dụng cụ học tập' },
      { name: 'Quà lưu niệm', slug: 'qua-luu-niem', description: 'Gấu bông, móc khóa logo UTE' },
      { name: 'Đồ điện tử', slug: 'do-dien-tu', description: 'Chuột, bàn phím, phụ kiện máy tính' }
    ]);

    // Seed Products với Cloudinary images
    console.log('📦 Seeding products with Cloudinary images...');
    const products = await Product.insertMany([
      // Đồng phục (cat 0)
      {
        name: 'Áo thun UTE Blue', slug: 'ao-thun-ute-blue', base_price: 120000,
        shop: shop._id, category: categories[0]._id, sku: 'UTE-AT-01',
        description: 'Áo thun cotton 100%, thêu logo UTE ngực trái. Phong cách trẻ trung, thoáng mát.',
        average_rating: 4.8,
        variants: [
          { variant_name: 'Size', variant_value: 'S', stock_quantity: 30, sku: 'UTE-AT-01-S' },
          { variant_name: 'Size', variant_value: 'M', stock_quantity: 50, sku: 'UTE-AT-01-M' },
          { variant_name: 'Size', variant_value: 'L', stock_quantity: 40, sku: 'UTE-AT-01-L' },
          { variant_name: 'Size', variant_value: 'XL', stock_quantity: 20, sku: 'UTE-AT-01-XL' },
        ],
        media: [{ media_type: 'image', media_url: uploadedImages['ao-thun-ute-blue'], sort_order: 0 }]
      },
      {
        name: 'Áo Polo UTE Premium', slug: 'ao-polo-ute', base_price: 185000,
        shop: shop._id, category: categories[0]._id, sku: 'UTE-AP-01',
        description: 'Áo polo cao cấp, vải cotton pique, form dáng lịch sự. Phù hợp mặc đi học và các dịp trang trọng.',
        average_rating: 4.6,
        variants: [
          { variant_name: 'Size', variant_value: 'M', stock_quantity: 35, sku: 'UTE-AP-01-M' },
          { variant_name: 'Size', variant_value: 'L', stock_quantity: 30, sku: 'UTE-AP-01-L' },
        ],
        media: [{ media_type: 'image', media_url: uploadedImages['ao-polo-ute'], sort_order: 0 }]
      },
      {
        name: 'Nón Lưỡi Trai UTE Classic', slug: 'non-ute-classic', base_price: 75000,
        shop: shop._id, category: categories[0]._id, sku: 'UTE-NON-01',
        description: 'Nón lưỡi trai thêu logo UTE nổi bật. Chất liệu vải canvas bền chắc, điều chỉnh được kích cỡ.',
        average_rating: 4.5, sold_count: 320, review_count: 89,
        variants: [{ variant_name: 'Màu', variant_value: 'Xanh Navy', stock_quantity: 60, sku: 'UTE-NON-01-NAVY' }],
        media: [
          { media_type: 'image', media_url: uploadedImages['non-ute-classic'], sort_order: 0 },
          { media_type: 'image', media_url: uploadedImages['non-ute-classic-2'], sort_order: 1 }
        ]
      },
      // Sách (cat 1)
      {
        name: 'Giáo trình Triết học Mác-Lênin', slug: 'giao-trinh-triet', base_price: 45000,
        shop: shop._id, category: categories[1]._id, sku: 'UTE-GT-01',
        description: 'Giáo trình Triết học Mác-Lênin dùng trong chương trình đại học. Bản mới nhất năm 2024.',
        average_rating: 4.2, sold_count: 520, review_count: 134,
        variants: [{ variant_name: 'Phiên bản', variant_value: '2024', stock_quantity: 100, sku: 'UTE-GT-01-2024' }],
        media: [
          { media_type: 'image', media_url: uploadedImages['giao-trinh-triet'], sort_order: 0 },
          { media_type: 'image', media_url: uploadedImages['giao-trinh-triet-2'], sort_order: 1 }
        ]
      },
      {
        name: 'Giáo trình Công nghệ Thông tin', slug: 'giao-trinh-cntt', base_price: 65000,
        shop: shop._id, category: categories[1]._id, sku: 'UTE-GT-02',
        description: 'Tài liệu học tập chuyên ngành CNTT tại UTE. Bao gồm lý thuyết và bài tập thực hành.',
        average_rating: 4.7, sold_count: 380, review_count: 98,
        variants: [{ variant_name: 'Phiên bản', variant_value: '2025', stock_quantity: 80, sku: 'UTE-GT-02-2025' }],
        media: [
          { media_type: 'image', media_url: uploadedImages['giao-trinh-cntt'], sort_order: 0 },
          { media_type: 'image', media_url: uploadedImages['giao-trinh-cntt-2'], sort_order: 1 }
        ]
      },
      // Văn phòng phẩm (cat 2)
      {
        name: 'Bút bi Logo UTE (Hộp 10 cái)', slug: 'but-bi-ute', base_price: 45000,
        shop: shop._id, category: categories[2]._id, sku: 'UTE-VP-01',
        description: 'Bút bi xanh mực trơn, in logo UTE. Dùng cho học tập và làm việc hàng ngày.',
        average_rating: 4.3, sold_count: 1200, review_count: 210,
        variants: [{ variant_name: 'Màu mực', variant_value: 'Xanh', stock_quantity: 500, sku: 'UTE-VP-01-BLUE' }],
        media: [
          { media_type: 'image', media_url: uploadedImages['but-bi-ute'], sort_order: 0 },
          { media_type: 'image', media_url: uploadedImages['but-bi-ute-2'], sort_order: 1 }
        ]
      },
      {
        name: 'Vở ghi UTE 200 trang', slug: 'vo-ghi-ute', base_price: 25000,
        shop: shop._id, category: categories[2]._id, sku: 'UTE-VP-02',
        description: 'Vở học sinh 200 trang, bìa cứng in logo UTE. Giấy trắng mịn, kẻ dòng đều.',
        average_rating: 4.4, sold_count: 870, review_count: 156,
        variants: [{ variant_name: 'Số trang', variant_value: '200', stock_quantity: 300, sku: 'UTE-VP-02-200' }],
        media: [
          { media_type: 'image', media_url: uploadedImages['vo-ghi-ute'], sort_order: 0 },
          { media_type: 'image', media_url: uploadedImages['vo-ghi-ute-2'], sort_order: 1 }
        ]
      },
      // Quà lưu niệm (cat 3)
      {
        name: 'Gấu bông UTE 20cm', slug: 'gau-bong-ute', base_price: 85000,
        shop: shop._id, category: categories[3]._id, sku: 'UTE-QL-01',
        description: 'Gấu bông nhồi bông cao cấp, mặc đồng phục UTE thu nhỏ. Quà tặng ý nghĩa cho sinh viên.',
        average_rating: 4.9, sold_count: 450, review_count: 203,
        variants: [{ variant_name: 'Kích cỡ', variant_value: '20cm', stock_quantity: 20, sku: 'UTE-QL-01-20' }],
        media: [
          { media_type: 'image', media_url: uploadedImages['gau-bong-ute'], sort_order: 0 },
          { media_type: 'image', media_url: uploadedImages['gau-bong-ute-2'], sort_order: 1 }
        ]
      },
      {
        name: 'Móc khóa Logo UTE Kim loại', slug: 'moc-khoa-ute', base_price: 35000,
        shop: shop._id, category: categories[3]._id, sku: 'UTE-QL-02',
        description: 'Móc khóa kim loại khắc logo UTE chất lượng cao. Không gỉ, bền đẹp theo thời gian.',
        average_rating: 4.6,
        variants: [{ variant_name: 'Màu', variant_value: 'Vàng Gold', stock_quantity: 100, sku: 'UTE-QL-02-GOLD' }],
        media: [{ media_type: 'image', media_url: uploadedImages['moc-khoa-ute'], sort_order: 0 }]
      },
      // Đồ điện tử (cat 4)
      {
        name: 'Chuột không dây Logitech M185', slug: 'chuot-logitech', base_price: 250000,
        shop: shop._id, category: categories[4]._id, sku: 'UTE-DT-01',
        description: 'Chuột không dây Logitech M185. Kết nối USB Nano, pin AA dùng được 12 tháng. Nhỏ gọn, phù hợp cầm tay.',
        average_rating: 4.7, sold_count: 690, review_count: 178,
        variants: [
          { variant_name: 'Màu', variant_value: 'Đen', stock_quantity: 15, sku: 'UTE-DT-01-BLACK' },
          { variant_name: 'Màu', variant_value: 'Xám', stock_quantity: 10, sku: 'UTE-DT-01-GREY' }
        ],
        media: [
          { media_type: 'image', media_url: uploadedImages['chuot-logitech'], sort_order: 0 },
          { media_type: 'image', media_url: uploadedImages['chuot-logitech-2'], sort_order: 1 }
        ]
      },
      {
        name: 'Bàn phím cơ Gaming RK61', slug: 'ban-phim-co', base_price: 850000,
        shop: shop._id, category: categories[4]._id, sku: 'UTE-DT-02',
        description: 'Bàn phím cơ 60% RK61, switch Red/Brown lựa chọn. LED RGB backlight, kết nối Bluetooth + USB.',
        average_rating: 4.5, sold_count: 230, review_count: 87,
        variants: [
          { variant_name: 'Switch', variant_value: 'Red', stock_quantity: 8, additional_price: 0, sku: 'UTE-DT-02-RED' },
          { variant_name: 'Switch', variant_value: 'Brown', stock_quantity: 8, additional_price: 50000, sku: 'UTE-DT-02-BROWN' }
        ],
        media: [
          { media_type: 'image', media_url: uploadedImages['ban-phim-co'], sort_order: 0 },
          { media_type: 'image', media_url: uploadedImages['ban-phim-co-2'], sort_order: 1 }
        ]
      },
      {
        name: 'Tai nghe Sony WH-1000XM4', slug: 'tai-nghe-sony', base_price: 3500000,
        shop: shop._id, category: categories[4]._id, sku: 'UTE-DT-03',
        description: 'Tai nghe chống ồn cao cấp Sony WH-1000XM4. Pin 30 giờ, Bluetooth 5.0, chất lượng âm thanh Hi-Res.',
        average_rating: 4.9, sold_count: 145, review_count: 112,
        variants: [
          { variant_name: 'Màu', variant_value: 'Đen', stock_quantity: 5, sku: 'UTE-DT-03-BLACK' },
          { variant_name: 'Màu', variant_value: 'Bạc', stock_quantity: 3, sku: 'UTE-DT-03-SILVER' }
        ],
        media: [
          { media_type: 'image', media_url: uploadedImages['tai-nghe-sony'], sort_order: 0 },
          { media_type: 'image', media_url: uploadedImages['tai-nghe-sony-2'], sort_order: 1 },
          { media_type: 'image', media_url: uploadedImages['tai-nghe-sony-3'], sort_order: 2 }
        ]
      },
    ]);
    console.log(`  ✅ ${products.length} products seeded with Cloudinary images!\n`);

    // Seed Campaigns & Coupons
    const now = new Date();
    const campaign = await Campaign.create({
      name: 'Chào mừng Tân Sinh Viên 2026', slug: 'chao-tan-sv-2026',
      description: 'Giảm giá 10% toàn bộ sản phẩm cho sinh viên năm nhất. Dùng mã UTE10 khi thanh toán.',
      start_at: now, end_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      type: 'discount', value: 10, status: 'active'
    });
    await Coupon.insertMany([
      { code: 'UTE10', type: 'percent', value: 10, campaign: campaign._id, status: 'active' },
      { code: 'WELCOME50', type: 'fixed_amount', value: 50000, min_order_total: 200000, status: 'active' },
      { code: 'FREESHIP', type: 'fixed_amount', value: 15000, status: 'active' },
      { code: 'COINBACK', type: 'percent', value: 5, status: 'active' },
      { code: 'SV-GIOI', type: 'percent', value: 20, status: 'active' }
    ]);

    // Seed Orders
    const orders = await Order.insertMany([
      { order_code: 'ORD001', customer: users[2]._id, shipper: users[4]._id, status: 'completed', total_base: 120000, shipping_fee: 15000, total_final: 135000, payment_status: 'paid', items: [{ product: products[0]._id, quantity: 1, price_at_buy: 120000 }], history: [{ status: 'pending' }, { status: 'completed', note: 'Giao hàng thành công' }] },
      { order_code: 'ORD002', customer: users[3]._id, status: 'pending', total_base: 45000, total_final: 45000, items: [{ product: products[3]._id, quantity: 1, price_at_buy: 45000 }] },
      { order_code: 'ORD003', customer: users[2]._id, status: 'shipping', total_base: 85000, total_final: 85000, items: [{ product: products[7]._id, quantity: 1, price_at_buy: 85000 }] },
      { order_code: 'ORD004', customer: users[3]._id, status: 'cancelled', total_base: 45000, total_final: 45000, items: [{ product: products[5]._id, quantity: 1, price_at_buy: 45000 }], cancellation: { user: users[3]._id, reason: 'Đặt nhầm' } },
      { order_code: 'ORD005', customer: users[2]._id, status: 'pending', total_base: 250000, total_final: 250000, items: [{ product: products[9]._id, quantity: 1, price_at_buy: 250000 }] }
    ]);

    // Seed Carts
    await Cart.insertMany(users.filter(u => u.role === 'customer').map(u => ({
      user: u._id, items: [{ product: products[0]._id, quantity: 1 }]
    })));

    // Seed Notifications
    await Notification.insertMany([
      { user: users[2]._id, title: 'Đơn hàng đã giao', content: 'Đơn hàng ORD001 đã hoàn tất', type: 'order' },
      { user: users[3]._id, title: 'Khuyến mãi mới', content: 'Nhập mã UTE10 để được giảm 10%', type: 'promotion' },
      { user: users[2]._id, title: 'Hệ thống bảo trì', content: 'Hệ thống sẽ bảo trì vào 12h đêm nay', type: 'system' },
      { user: users[4]._id, title: 'Đơn hàng mới', content: 'Bạn có đơn hàng ORD003 cần giao', type: 'order' },
    ]);

    // Seed CoinTransactions
    await CoinTransaction.insertMany([
      { user: users[2]._id, amount: 10, type: 'earn', balance_before: 490, balance_after: 500, description: 'Tích xu từ đơn ORD001' },
      { user: users[3]._id, amount: -50, type: 'spend', balance_before: 250, balance_after: 200, description: 'Dùng xu cho đơn ORD002' },
      { user: users[2]._id, amount: 100, type: 'earn', balance_before: 0, balance_after: 100, description: 'Thưởng đăng ký' },
    ]);

    console.log('🚀 SEEDING COMPLETED SUCCESSFULLY!');
    process.exit();
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    process.exit(1);
  }
};

seedData();
