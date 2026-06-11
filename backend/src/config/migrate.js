const { db } = require('./database');

const createTables = () => {
  db.exec('BEGIN');

  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        phone TEXT,
        avatar_url TEXT,
        role TEXT DEFAULT 'buyer' CHECK (role IN ('buyer','seller','breeder','vet','admin')),
        location TEXT,
        latitude REAL,
        longitude REAL,
        bio TEXT,
        is_verified INTEGER DEFAULT 0,
        is_active INTEGER DEFAULT 1,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      );
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS pets (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        owner_id TEXT REFERENCES users(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        species TEXT NOT NULL,
        breed TEXT,
        gender TEXT CHECK (gender IN ('male','female','unknown')),
        birth_date TEXT,
        color TEXT,
        weight REAL,
        height REAL,
        microchip_id TEXT,
        father_id TEXT REFERENCES pets(id) ON DELETE SET NULL,
        mother_id TEXT REFERENCES pets(id) ON DELETE SET NULL,
        health_status TEXT DEFAULT 'healthy',
        vaccination_status TEXT DEFAULT 'not_vaccinated',
        is_neutered INTEGER DEFAULT 0,
        description TEXT,
        avatar_url TEXT,
        gallery_urls TEXT,
        pedigree_number TEXT,
        registration_number TEXT,
        is_active INTEGER DEFAULT 1,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      );
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS pet_lineage (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        pet_id TEXT REFERENCES pets(id) ON DELETE CASCADE,
        ancestor_id TEXT REFERENCES pets(id) ON DELETE CASCADE,
        generation INTEGER NOT NULL,
        relationship TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now'))
      );
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS seller_profiles (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        user_id TEXT REFERENCES users(id) ON DELETE CASCADE UNIQUE,
        business_name TEXT,
        business_license TEXT,
        verification_status TEXT DEFAULT 'pending',
        verification_documents TEXT,
        rating REAL DEFAULT 0,
        total_reviews INTEGER DEFAULT 0,
        total_sales INTEGER DEFAULT 0,
        response_rate REAL DEFAULT 0,
        response_time_hours INTEGER DEFAULT 24,
        specialties TEXT,
        experience_years INTEGER,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      );
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS marketplace_listings (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        seller_id TEXT REFERENCES users(id) ON DELETE CASCADE,
        pet_id TEXT REFERENCES pets(id) ON DELETE SET NULL,
        listing_type TEXT CHECK (listing_type IN ('sale','adoption','breeding')),
        title TEXT NOT NULL,
        description TEXT,
        price REAL,
        currency TEXT DEFAULT 'USD',
        breed TEXT,
        species TEXT,
        age_months INTEGER,
        gender TEXT,
        location TEXT,
        latitude REAL,
        longitude REAL,
        images TEXT,
        videos TEXT,
        health_certificate_url TEXT,
        vaccination_proof_url TEXT,
        status TEXT DEFAULT 'active' CHECK (status IN ('active','reserved','sold','expired','removed')),
        is_vaccinated INTEGER DEFAULT 0,
        is_verified INTEGER DEFAULT 0,
        views INTEGER DEFAULT 0,
        favorites INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      );
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        seller_id TEXT REFERENCES users(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        description TEXT,
        category TEXT CHECK (category IN ('food','accessories','clothing','grooming','toys','health','beds','other')),
        subcategory TEXT,
        price REAL NOT NULL,
        currency TEXT DEFAULT 'USD',
        brand TEXT,
        images TEXT,
        stock_quantity INTEGER DEFAULT 0,
        target_species TEXT,
        rating REAL DEFAULT 0,
        total_reviews INTEGER DEFAULT 0,
        is_active INTEGER DEFAULT 1,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      );
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS product_reviews (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        product_id TEXT REFERENCES products(id) ON DELETE CASCADE,
        user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
        rating INTEGER CHECK (rating >= 1 AND rating <= 5),
        title TEXT,
        comment TEXT,
        images TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      );
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS seller_reviews (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        seller_id TEXT REFERENCES users(id) ON DELETE CASCADE,
        reviewer_id TEXT REFERENCES users(id) ON DELETE CASCADE,
        listing_id TEXT REFERENCES marketplace_listings(id) ON DELETE SET NULL,
        rating INTEGER CHECK (rating >= 1 AND rating <= 5),
        pet_health_rating INTEGER CHECK (pet_health_rating >= 1 AND pet_health_rating <= 5),
        communication_rating INTEGER CHECK (communication_rating >= 1 AND communication_rating <= 5),
        delivery_rating INTEGER CHECK (delivery_rating >= 1 AND delivery_rating <= 5),
        comment TEXT,
        images TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      );
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS breeding_records (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        breeder_id TEXT REFERENCES users(id) ON DELETE CASCADE,
        sire_id TEXT REFERENCES pets(id) ON DELETE CASCADE,
        dam_id TEXT REFERENCES pets(id) ON DELETE CASCADE,
        breeding_date TEXT,
        expected_birth_date TEXT,
        actual_birth_date TEXT,
        litter_size INTEGER,
        status TEXT DEFAULT 'planned' CHECK (status IN ('planned','confirmed','pregnant','born','completed','cancelled')),
        ai_compatibility_score REAL,
        genetic_risk_level TEXT,
        notes TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      );
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS breeding_puppies (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        breeding_id TEXT REFERENCES breeding_records(id) ON DELETE CASCADE,
        pet_id TEXT REFERENCES pets(id) ON DELETE SET NULL,
        gender TEXT,
        color TEXT,
        birth_weight REAL,
        status TEXT DEFAULT 'available',
        owner_id TEXT REFERENCES users(id) ON DELETE SET NULL,
        created_at TEXT DEFAULT (datetime('now'))
      );
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS health_records (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        pet_id TEXT REFERENCES pets(id) ON DELETE CASCADE,
        record_type TEXT CHECK (record_type IN ('vaccination','checkup','treatment','surgery','prescription','lab_result','other')),
        title TEXT NOT NULL,
        description TEXT,
        vet_id TEXT REFERENCES users(id) ON DELETE SET NULL,
        date TEXT NOT NULL,
        next_due_date TEXT,
        documents TEXT,
        medications TEXT,
        cost REAL,
        created_at TEXT DEFAULT (datetime('now'))
      );
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS vet_profiles (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        user_id TEXT REFERENCES users(id) ON DELETE CASCADE UNIQUE,
        license_number TEXT,
        specialization TEXT,
        clinic_name TEXT,
        clinic_address TEXT,
        consultation_fee REAL,
        is_available INTEGER DEFAULT 1,
        available_slots TEXT,
        rating REAL DEFAULT 0,
        total_consultations INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      );
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS consultations (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        pet_id TEXT REFERENCES pets(id) ON DELETE CASCADE,
        owner_id TEXT REFERENCES users(id) ON DELETE CASCADE,
        vet_id TEXT REFERENCES users(id) ON DELETE CASCADE,
        consultation_type TEXT CHECK (consultation_type IN ('video','chat','in_person')),
        scheduled_at TEXT NOT NULL,
        duration_minutes INTEGER DEFAULT 30,
        status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled','in_progress','completed','cancelled','no_show')),
        symptoms TEXT,
        diagnosis TEXT,
        prescription TEXT,
        notes TEXT,
        fee REAL,
        payment_status TEXT DEFAULT 'pending',
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      );
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS community_posts (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
        pet_id TEXT REFERENCES pets(id) ON DELETE SET NULL,
        content TEXT NOT NULL,
        media_urls TEXT,
        media_type TEXT CHECK (media_type IN ('image','video','none')),
        likes_count INTEGER DEFAULT 0,
        comments_count INTEGER DEFAULT 0,
        shares_count INTEGER DEFAULT 0,
        is_active INTEGER DEFAULT 1,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      );
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS post_likes (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        post_id TEXT REFERENCES community_posts(id) ON DELETE CASCADE,
        user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
        created_at TEXT DEFAULT (datetime('now')),
        UNIQUE(post_id, user_id)
      );
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS post_comments (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        post_id TEXT REFERENCES community_posts(id) ON DELETE CASCADE,
        user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
        parent_id TEXT REFERENCES post_comments(id) ON DELETE CASCADE,
        content TEXT NOT NULL,
        likes_count INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now'))
      );
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS user_follows (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        follower_id TEXT REFERENCES users(id) ON DELETE CASCADE,
        following_id TEXT REFERENCES users(id) ON DELETE CASCADE,
        created_at TEXT DEFAULT (datetime('now')),
        UNIQUE(follower_id, following_id)
      );
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS favorites (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
        listing_id TEXT REFERENCES marketplace_listings(id) ON DELETE CASCADE,
        created_at TEXT DEFAULT (datetime('now')),
        UNIQUE(user_id, listing_id)
      );
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        buyer_id TEXT REFERENCES users(id) ON DELETE CASCADE,
        seller_id TEXT REFERENCES users(id) ON DELETE CASCADE,
        listing_id TEXT REFERENCES marketplace_listings(id) ON DELETE SET NULL,
        product_id TEXT REFERENCES products(id) ON DELETE SET NULL,
        quantity INTEGER DEFAULT 1,
        total_amount REAL NOT NULL,
        commission_amount REAL,
        status TEXT DEFAULT 'pending' CHECK (status IN ('pending','confirmed','shipped','delivered','completed','cancelled','disputed')),
        shipping_address TEXT,
        tracking_number TEXT,
        payment_method TEXT,
        payment_status TEXT DEFAULT 'pending',
        escrow_released INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      );
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        sender_id TEXT REFERENCES users(id) ON DELETE CASCADE,
        receiver_id TEXT REFERENCES users(id) ON DELETE CASCADE,
        content TEXT NOT NULL,
        media_url TEXT,
        is_read INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now'))
      );
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS notifications (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        data TEXT,
        is_read INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now'))
      );
    `);

    // Create indexes
    db.exec(`CREATE INDEX IF NOT EXISTS idx_pets_owner ON pets(owner_id);`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_pets_breed ON pets(breed);`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_pets_species ON pets(species);`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_listings_seller ON marketplace_listings(seller_id);`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_listings_status ON marketplace_listings(status);`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_listings_breed ON marketplace_listings(breed);`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_products_seller ON products(seller_id);`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_health_records_pet ON health_records(pet_id);`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_breeding_breeder ON breeding_records(breeder_id);`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_consultations_owner ON consultations(owner_id);`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_consultations_vet ON consultations(vet_id);`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_community_posts_user ON community_posts(user_id);`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id);`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_messages_receiver ON messages(receiver_id);`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_lineage_pet ON pet_lineage(pet_id);`);

    db.exec('COMMIT');
    console.log('All tables created successfully!');
  } catch (err) {
    db.exec('ROLLBACK');
    console.error('Migration failed:', err);
    throw err;
  }
};

createTables();
