import mongoose from 'mongoose';
import 'dotenv/config';

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  const User = (await import('./Backend/model/user.js')).default;
  
  // Register a user
  let user = await User.findOne({ email: 'admin3@example.com' });
  if (!user) {
    const fetch = (await import('node-fetch')).default || globalThis.fetch;
    const res = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Admin3', email: 'admin3@example.com', password: 'password123' })
    });
    const data = await res.json();
    user = await User.findOne({ email: 'admin3@example.com' });
  }

  // Update role
  user.role = 'admin';
  await user.save();

  // Login
  const fetch = (await import('node-fetch')).default || globalThis.fetch;
  const loginRes = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin3@example.com', password: 'password123' })
  });
  const loginData = await loginRes.json();
  const token = loginData.token;

  // Create product
  const prodRes = await fetch('http://localhost:5000/api/products', {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}` 
    },
    body: JSON.stringify({
      name: 'cap',
      price: 123,
      description: 'it is a good cAP',
      category: 'Clothing',
      image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRe54xjrgG8HA3n6c83uVGNZZW2StM0A4dLVA&s',
      images: [
        'https://images.meesho.com/images/products/411056519/wltfe_1080.webp',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQAjhlqlJD0gBX-apxcy_XHFOLq4Sbzh-fC7g&s'
      ],
      stock: 6
    })
  });

  const text = await prodRes.text();
  console.log("STATUS:", prodRes.status);
  console.log("RESPONSE:", text);
  process.exit(0);
}
run();
