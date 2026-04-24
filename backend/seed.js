require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Mechanic = require('./models/Mechanic');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    await Mechanic.deleteMany({});

    // Admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@mechafind.com',
      password: 'admin123',
      role: 'admin',
    });

    // Demo user
    const demoUser = await User.create({
      name: 'Demo User',
      email: 'user@mechafind.com',
      password: 'user123',
      role: 'user',
      phone: '9876543210',
      location: { address: 'Hyderabad, India', lat: 17.385, lng: 78.4867 },
    });

    // Mechanics
    const mechanicsData = [
      {
        name: 'Ravi Kumar',
        email: 'ravi@mechafind.com',
        shop: 'Ravi Auto Works',
        spec: ['car', 'bike'],
        exp: 12,
        phone: '9812345001',
        addr: 'Banjara Hills, Hyderabad',
        lat: 17.4126,
        lng: 78.4392,
      },
      {
        name: 'Suresh Patel',
        email: 'suresh@mechafind.com',
        shop: 'Quick Fix Garage',
        spec: ['bike'],
        exp: 8,
        phone: '9812345002',
        addr: 'Madhapur, Hyderabad',
        lat: 17.4483,
        lng: 78.3915,
      },
      {
        name: 'Arjun Reddy',
        email: 'arjun@mechafind.com',
        shop: 'Reddy Motors',
        spec: ['car', 'truck'],
        exp: 15,
        phone: '9812345003',
        addr: 'Gachibowli, Hyderabad',
        lat: 17.4401,
        lng: 78.3489,
      },
      {
        name: 'Mohammed Ali',
        email: 'ali@mechafind.com',
        shop: 'Ali Auto Care',
        spec: ['auto', 'bike'],
        exp: 10,
        phone: '9812345004',
        addr: 'Secunderabad, Hyderabad',
        lat: 17.4399,
        lng: 78.4983,
      },
      {
        name: 'Vikram Singh',
        email: 'vikram@mechafind.com',
        shop: 'Singh Service Station',
        spec: ['car'],
        exp: 20,
        phone: '9812345005',
        addr: 'Jubilee Hills, Hyderabad',
        lat: 17.4239,
        lng: 78.4738,
      },
      {
        name: 'Karthik Rao',
        email: 'karthik@mechafind.com',
        shop: 'Rao Truck Masters',
        spec: ['truck', 'bus'],
        exp: 18,
        phone: '9812345006',
        addr: 'Kukatpally, Hyderabad',
        lat: 17.4849,
        lng: 78.4138,
      },
    ];

    for (const m of mechanicsData) {
      const user = await User.create({
        name: m.name,
        email: m.email,
        password: 'mech123',
        role: 'mechanic',
        phone: m.phone,
      });
      await Mechanic.create({
        userId: user._id,
        shopName: m.shop,
        specialization: m.spec,
        experience: m.exp,
        description: `Professional ${m.spec.join(', ')} servicing with ${m.exp}+ years of experience. Quality work, fair prices.`,
        phone: m.phone,
        location: { address: m.addr, lat: m.lat, lng: m.lng },
        availability: 'available',
        services: ['Oil Change', 'Brake Service', 'Engine Repair', 'Tyre Replacement'],
        priceRange: '₹₹',
        verified: true,
        rating: 4 + Math.random(),
        totalReviews: Math.floor(Math.random() * 50) + 10,
      });
    }

    console.log('✅ Seed complete');
    console.log('Admin: admin@mechafind.com / admin123');
    console.log('User:  user@mechafind.com  / user123');
    console.log('Mech:  ravi@mechafind.com  / mech123');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seed();
