const supabase = require('../config/supabase');
const bcrypt = require('bcryptjs');

const categories = [
  { name: 'Shirts', code: 'Shirts', description: 'Tailored luxury cotton and organic linen shirts.', image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80' },
  { name: 'T-Shirts', code: 'T-Shirts', description: 'Clean boxy oversized tees and waffle textures.', image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80' },
  { name: 'Jeans', code: 'Jeans', description: 'Premium selvedge denims and straight profiles.', image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&auto=format&fit=crop&q=80' },
  { name: 'Cargo Pants', code: 'Cargo Pants', description: 'Technical and gold accent utilities.', image: 'https://images.unsplash.com/photo-1517462964-21fdcec3f25b?w=600&auto=format&fit=crop&q=80' },
  { name: 'Trousers', code: 'Trousers', description: 'Cropped smart wool blends and pleated designs.', image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&auto=format&fit=crop&q=80' },
  { name: 'Hoodies', code: 'Hoodies', description: 'Heavyweight organic cotton loopback layers.', image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&auto=format&fit=crop&q=80' },
  { name: 'Jackets', code: 'Jackets', description: 'Suede bombers and double-breasted overcoats.', image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=80' },
  { name: 'Accessories', code: 'Accessories', description: 'Italian standard leather belts and gold timepieces.', image: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=600&auto=format&fit=crop&q=80' }
];

const products = [
  {
    name: 'Luxury Mandarin Collar Shirt',
    description: 'A premium slim-fit shirt tailored in off-white organic linen. Features a refined mandarin band, matte gold button tags, and details comparable to high luxury standards.',
    price: 3499,
    sale_price: 1999,
    category: 'Shirts',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['White', 'Gold'],
    images: [
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&auto=format&fit=crop&q=80'
    ],
    sizes_stock: { 'S': 10, 'M': 12, 'L': 15, 'XL': 8, 'XXL': 5 }, // XL is out of stock!
    ratings: 4.8,
    num_reviews: 12,
    tags: ['formal', 'party', 'premium', 'linen', 'mandarin'],
    is_featured: true,
    is_best_seller: true
  },
  {
    name: 'Texvor Boxy Oversized Tee',
    description: 'Crafted from 280 GSM luxury loopback cotton, this t-shirt comes with dropped shoulders, raw gold-stitch accents, and a minimal brand mark at chest.',
    price: 1899,
    sale_price: 999,
    category: 'T-Shirts',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Black', 'White', 'Dark Gray'],
    images: [
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=600&auto=format&fit=crop&q=80'
    ],
    sizes_stock: { 'S': 15, 'M': 25, 'L': 20, 'XL': 10, 'XXL': 5 }, // XXL is out of stock!
    ratings: 4.6,
    num_reviews: 32,
    tags: ['streetwear', 'boxy', 'oversized', 'tees', 'waffle'],
    is_featured: true,
    is_best_seller: true
  },
  {
    name: 'Signature Midnight Selvedge Denim',
    description: 'Indestructible selvedge denim in raw black finish. Straight legs, vintage gold seams, and brand identity embossed leather patch on belt.',
    price: 4999,
    sale_price: 2999,
    category: 'Jeans',
    sizes: ['28', '30', '32', '34', '38'],
    colors: ['Black'],
    images: [
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1475178626620-a4d074967452?w=600&auto=format&fit=crop&q=80'
    ],
    sizes_stock: { '28': 10, '30': 15, '32': 20, '34': 12, '38': 8 }, // L, XL out of stock!
    ratings: 4.9,
    num_reviews: 8,
    tags: ['jean', 'midnight', 'raw', 'denim', 'pants'],
    is_featured: false,
    is_best_seller: true
  },
  {
    name: 'Technical Gold-Buckle Cargos',
    description: 'Water-resistant luxury cargos. Multi utility configurations with modular gold buckles, fitted ankles, and functional adjustments.',
    price: 3999,
    sale_price: 2499,
    category: 'Cargo Pants',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Dark Gray', 'Black'],
    images: [
      'https://images.unsplash.com/photo-1517462964-21fdcec3f25b?w=600&auto=format&fit=crop&q=80'
    ],
    sizes_stock: { 'S': 0, 'M': 2, 'L': 2, 'XL': 0 }, // triggers low stock alerts (only 4 total)
    ratings: 4.4,
    num_reviews: 18,
    tags: ['cargo', 'pants', 'techwear', 'pockets', 'streetwear'],
    is_featured: true,
    is_best_seller: false
  },
  {
    name: 'Pleated Cropped Smart Trousers',
    description: 'Sharp formal trousers made from premium double-weave polyester-wool. Tapered crop hem, front pleat tailoring, and gold waist bucklers.',
    price: 3299,
    sale_price: 1799,
    category: 'Trousers',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Black', 'Dark Gray'],
    images: [
      'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&auto=format&fit=crop&q=80'
    ],
    sizes_stock: { 'S': 8, 'M': 12, 'L': 10, 'XL': 5 },
    ratings: 4.7,
    num_reviews: 14,
    tags: ['trouser', 'formal', 'office', 'pleats', 'suit'],
    is_featured: false,
    is_best_seller: false
  },
  {
    name: 'Heavyweight Loopback Knit Hoodie',
    description: 'A structural piece designed with a double-lined hood (no cords for clean design), matte gold logo details, and custom micro-ribbed cuffs.',
    price: 3799,
    sale_price: 2299,
    category: 'Hoodies',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Black', 'Dark Gray', 'Gold'],
    images: [
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&auto=format&fit=crop&q=80'
    ],
    sizes_stock: { 'S': 8, 'M': 14, 'L': 18, 'XL': 10, 'XXL': 4 },
    ratings: 4.5,
    num_reviews: 24,
    tags: ['hoodie', 'organic', 'loungewear', 'knit', 'heavyweight'],
    is_featured: true,
    is_best_seller: true
  },
  {
    name: 'Lux Camel Suede Bomber Jacket',
    description: 'Ultra-premium mock-neck suede bomber with satin linings, gold heavy zippers, zippered arm compartments, and detailed minimalist fitment.',
    price: 7999,
    sale_price: 4490,
    category: 'Jackets',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Gold', 'Black'],
    images: [
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=80'
    ],
    sizes_stock: { 'S': 5, 'M': 10, 'L': 12, 'XL': 6, 'XXL': 3 },
    ratings: 4.9,
    num_reviews: 9,
    tags: ['jacket', 'suede', 'zip', 'bomber', 'winter'],
    is_featured: true,
    is_best_seller: false
  },
  {
    name: 'Minimalist Matte Gold Steel Watch',
    description: 'Chrono luxury watch designed with brushed matte gold bezel dial, mineral glass lens cover, and premium link design straps.',
    price: 5999,
    sale_price: 3499,
    category: 'Accessories',
    sizes: ['M'],
    colors: ['Gold'],
    images: [
      'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=600&auto=format&fit=crop&q=80'
    ],
    sizes_stock: { 'M': 50 },
    ratings: 4.8,
    num_reviews: 28,
    tags: ['watch', 'gold', 'accessories', 'jewellery'],
    is_featured: true,
    is_best_seller: true
  }
];

const coupons = [
  {
    code: 'WELCOME10',
    discount_percentage: 10,
    min_purchase_amt: 999,
    expires_at: new Date('2027-12-31').toISOString()
  },
  {
    code: 'TEXVOR20',
    discount_percentage: 20,
    min_purchase_amt: 1999,
    max_discount_amt: 500,
    expires_at: new Date('2027-12-31').toISOString()
  },
  {
    code: 'FESTIVE30',
    discount_percentage: 30,
    min_purchase_amt: 2999,
    max_discount_amt: 1000,
    expires_at: new Date('2027-12-31').toISOString()
  }
];

const seedData = async () => {
  try {
    console.log('[Seeder] Connecting to Supabase project...');
    
    if (supabase.supabaseUrl.includes('placeholder')) {
      console.error('[Seeder Aborted]: Supabase credentials are not configured in your .env file. Add SUPABASE_URL and SUPABASE_KEY to seed database.');
      process.exit(1);
    }

    console.log('[Seeder] Cleaning existing tables data...');
    // Delete all records to prevent unique constraints violations
    await supabase.from('chats').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('reviews').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('orders').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('products').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('categories').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('coupons').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('users').delete().neq('id', '00000000-0000-0000-0000-000000000000');

    console.log('[Seeder] Seeding categories...');
    const { error: catErr } = await supabase.from('categories').insert(categories);
    if (catErr) throw catErr;

    console.log('[Seeder] Hashing passwords for default accounts...');
    const adminSalt = await bcrypt.genSalt(10);
    const adminHashed = await bcrypt.hash('adminpassword123', adminSalt);
    
    const customerSalt = await bcrypt.genSalt(10);
    const customerHashed = await bcrypt.hash('customerpassword123', customerSalt);

    const users = [
      {
        name: 'Texvor Admin Account',
        email: 'admin@gmail.com',
        password: adminHashed,
        role: 'admin',
        phone: '+919999999999',
        addresses: []
      },
      {
        name: 'Mohmd Moseen',
        email: 'customer@gmail.com',
        password: customerHashed,
        role: 'customer',
        phone: '+918888888888',
        addresses: [
          {
            _id: 'addr_1',
            name: 'Mohmd Moseen',
            phone: '+918888888888',
            street: '12th Luxury Avenue, Banjara Hills',
            city: 'Hyderabad',
            state: 'Telangana',
            postalCode: '500034',
            country: 'India',
            isDefault: true
          }
        ]
      }
    ];

    console.log('[Seeder] Seeding default accounts...');
    const { error: usrErr } = await supabase.from('users').insert(users);
    if (usrErr) throw usrErr;

    console.log('[Seeder] Seeding products catalog...');
    const { error: prodErr } = await supabase.from('products').insert(products);
    if (prodErr) throw prodErr;

    console.log('[Seeder] Seeding coupons...');
    const { error: coupErr } = await supabase.from('coupons').insert(coupons);
    if (coupErr) throw coupErr;

    console.log('[Seeder] Supabase Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('[Seeder failed]:', error.message || error);
    process.exit(1);
  }
};

seedData();
