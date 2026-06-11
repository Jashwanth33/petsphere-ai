const { db } = require('./database');
const bcrypt = require('bcryptjs');

const seed = async () => {
  const hashedPassword = await bcrypt.hash('password123', 10);

  db.exec('BEGIN');

  try {
    const users = [
      { email: 'admin@petsphere.com', first_name: 'Admin', last_name: 'User', role: 'admin' },
      { email: 'rajesh@petsphere.com', first_name: 'Rajesh', last_name: 'Kumar', role: 'seller', location: 'Mumbai, Maharashtra' },
      { email: 'priya@petsphere.com', first_name: 'Priya', last_name: 'Sharma', role: 'breeder', location: 'Delhi NCR' },
      { email: 'dr.amit@petsphere.com', first_name: 'Amit', last_name: 'Patel', role: 'vet', location: 'Bangalore, Karnataka' },
      { email: 'buyer@petsphere.com', first_name: 'Ananya', last_name: 'Singh', role: 'buyer', location: 'Pune, Maharashtra' },
    ];

    const insertUser = db.prepare(
      `INSERT OR IGNORE INTO users (email, password_hash, first_name, last_name, role, location, is_verified) VALUES (?, ?, ?, ?, ?, ?, 1)`
    );

    const userIds = {};
    for (const user of users) {
      const result = insertUser.run(user.email, hashedPassword, user.first_name, user.last_name, user.role, user.location);
      if (result.changes > 0) {
        const row = db.prepare('SELECT id FROM users WHERE email = ?').get(user.email);
        userIds[user.email] = row.id;
      } else {
        const row = db.prepare('SELECT id FROM users WHERE email = ?').get(user.email);
        userIds[user.email] = row.id;
      }
    }

    // Insert seller profiles with AWBI
    const insertSeller = db.prepare(
      `INSERT OR IGNORE INTO seller_profiles (user_id, business_name, business_license, verification_status, rating, total_reviews, total_sales, specialties, experience_years) VALUES (?, ?, ?, 'verified', ?, ?, ?, ?, ?)`
    );
    insertSeller.run(userIds['priya@petsphere.com'], 'Golden Paws Kennel', 'AWBI/DL/2023/1234', 4.8, 45, 120, 'dogs,breeding', 8);
    insertSeller.run(userIds['rajesh@petsphere.com'], 'Pet Paradise Store', 'AWBI/MH/2022/5678', 4.5, 30, 85, 'cats,accessories', 5);

    // Insert pets
    const insertPet = db.prepare(
      `INSERT OR IGNORE INTO pets (owner_id, name, species, breed, gender, color, weight, vaccination_status) VALUES (?, ?, ?, ?, ?, ?, ?, 'fully_vaccinated')`
    );
    insertPet.run(userIds['priya@petsphere.com'], 'Max', 'dog', 'Golden Retriever', 'male', 'Golden', 30.5);
    insertPet.run(userIds['priya@petsphere.com'], 'Bella', 'dog', 'Golden Retriever', 'female', 'Golden', 28.0);
    insertPet.run(userIds['rajesh@petsphere.com'], 'Whiskers', 'cat', 'Persian', 'male', 'White', 4.5);
    insertPet.run(userIds['buyer@petsphere.com'], 'Bruno', 'dog', 'Labrador', 'male', 'Black', 32.0);

    // Get pet IDs
    const petIds = {};
    const allPets = db.prepare('SELECT id, name FROM pets').all();
    allPets.forEach(p => petIds[p.name] = p.id);

    // Insert marketplace listings with INR prices
    const insertListing = db.prepare(
      `INSERT OR IGNORE INTO marketplace_listings (seller_id, pet_id, listing_type, title, description, price, breed, species, age_months, gender, location, status, is_verified) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', 1)`
    );
    insertListing.run(userIds['priya@petsphere.com'], petIds['Max'], 'sale', 'Beautiful Golden Retriever Puppy', 'Healthy, vaccinated Golden Retriever puppy from champion bloodline. Dewormed and microchipped.', 35000, 'Golden Retriever', 'dog', 3, 'male', 'Delhi NCR');
    insertListing.run(userIds['priya@petsphere.com'], petIds['Bella'], 'sale', 'Adorable Female Golden Retriever', 'Playful female Golden Retriever, excellent with kids. All vaccinations up to date.', 38000, 'Golden Retriever', 'dog', 3, 'female', 'Delhi NCR');
    insertListing.run(userIds['rajesh@petsphere.com'], petIds['Whiskers'], 'adoption', 'Loving Persian Cat Needs Home', 'Sweet Persian cat looking for a forever home. Litter trained and friendly.', 0, 'Persian', 'cat', 12, 'male', 'Mumbai, Maharashtra');

    // Insert products with INR prices
    const insertProduct = db.prepare(
      `INSERT OR IGNORE INTO products (seller_id, name, category, price, brand, target_species, stock_quantity) VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    insertProduct.run(userIds['rajesh@petsphere.com'], 'Pedigree Adult Dog Food - Chicken', 'food', 1299, 'Pedigree', 'dog', 100);
    insertProduct.run(userIds['rajesh@petsphere.com'], 'Cat Scratching Post with Toys', 'accessories', 1499, 'PetStar', 'cat', 50);
    insertProduct.run(userIds['rajesh@petsphere.com'], 'Dog Winter Jacket - Warm', 'clothing', 899, 'PetStyle', 'dog', 75);
    insertProduct.run(userIds['rajesh@petsphere.com'], 'Automatic Pet Feeder - 6 Meal', 'accessories', 3499, 'SmartPet', 'dog,cat', 30);
    insertProduct.run(userIds['rajesh@petsphere.com'], 'Whiskas Cat Food - Ocean Fish', 'food', 1150, 'Whiskas', 'cat', 80);
    insertProduct.run(userIds['rajesh@petsphere.com'], 'Dog Chew Toy Set (5 Pack)', 'toys', 599, 'PetJoy', 'dog', 60);

    // Insert vet profile
    const insertVet = db.prepare(
      `INSERT OR IGNORE INTO vet_profiles (user_id, license_number, specialization, clinic_name, clinic_address, consultation_fee, rating, total_consultations) VALUES (?, 'VET-KA-12345', 'Small Animal Medicine, Home Visits', 'Paws & Claws Pet Clinic', 'Koramangala, Bangalore, Karnataka', 500, 4.9, 200)`
    );
    insertVet.run(userIds['dr.amit@petsphere.com']);

    // Insert community posts
    const insertPost = db.prepare(
      `INSERT OR IGNORE INTO community_posts (user_id, content, media_type) VALUES (?, ?, 'image')`
    );
    insertPost.run(userIds['buyer@petsphere.com'], 'Bruno learned to shake hands today! So proud of my boy! 🐕 #PetLife #DogTraining');
    insertPost.run(userIds['priya@petsphere.com'], 'New litter of Golden Retriever puppies available in Delhi! All vaccinated and healthy. Contact for details. #GoldenRetriever #Puppies');

    db.exec('COMMIT');
    console.log('Seed data (India) inserted successfully!');
  } catch (err) {
    db.exec('ROLLBACK');
    console.error('Seed failed:', err);
    throw err;
  }
};

seed();
