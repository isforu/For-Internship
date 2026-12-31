import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/User.js';

/**
 * Safely creates or promotes an authorized Admin account from environment variables.
 * Never hardcodes credentials in source code.
 *
 * Usage:
 *   $env:ADMIN_EMAIL="admin@yourdomain.com"
 *   $env:ADMIN_PASSWORD="StrongPassword123!"
 *   $env:ADMIN_NAME="Platform Administrator"
 *   node src/utils/createAdmin.js
 */
async function createAdmin() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  const fullName = (process.env.ADMIN_NAME || 'INTERNIQO Administrator').trim();

  if (!email || !email.includes('@') || email.endsWith('.example')) {
    throw new Error('Set a real ADMIN_EMAIL environment variable before running createAdmin.js.');
  }
  if (password.length < 10) {
    throw new Error('Set ADMIN_PASSWORD with at least 10 characters.');
  }

  await connectDB();
  const passwordHash = await bcrypt.hash(password, 12);

  const user = await User.findOneAndUpdate(
    { email },
    {
      fullName,
      email,
      passwordHash,
      role: 'admin',
      isVerified: true,
      isActive: true,
    },
    { upsert: true, new: true }
  );

  console.log(`Admin account ready: ${user.email} (role: ${user.role}, id: ${user._id})`);
  await disconnectDB();
}

createAdmin().catch(async (err) => {
  console.error('createAdmin failed:', err.message);
  if (mongoose.connection.readyState !== 0) await disconnectDB();
  process.exit(1);
});
