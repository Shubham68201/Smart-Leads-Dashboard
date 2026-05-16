import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';

// Load .env from backend root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

// ─── Inline schemas (no model imports needed) ────────────────────────────────

const UserSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true },
    password: String,
    role: { type: String, enum: ['admin', 'sales'], default: 'sales' },
  },
  { timestamps: true }
);

const LeadSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    status: { type: String, enum: ['New', 'Contacted', 'Qualified', 'Lost'] },
    source: { type: String, enum: ['Website', 'Instagram', 'Referral'] },
    notes: String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

const User = mongoose.model('User', UserSchema);
const Lead = mongoose.model('Lead', LeadSchema);

// ─── Seed data ────────────────────────────────────────────────────────────────

const USERS: { name: string; email: string; password: string; role: string }[] = [
  {
    name: 'Admin User',
    email: 'admin@demo.com',
    password: 'password123',
    role: 'admin',
  },
  {
    name: 'Sarah Sales',
    email: 'sarah@demo.com',
    password: 'password123',
    role: 'sales',
  },
  {
    name: 'Raj Sharma',
    email: 'raj@demo.com',
    password: 'password123',
    role: 'sales',
  },
];

const LEAD_NAMES = [
  ['Rahul Verma',      'rahul.verma@example.com'],
  ['Priya Nair',       'priya.nair@example.com'],
  ['Amit Khanna',      'amit.khanna@techcorp.io'],
  ['Sneha Patel',      'sneha.patel@gmail.com'],
  ['Vikram Singh',     'vikram.s@startup.co'],
  ['Anjali Mehta',     'anjali.mehta@outlook.com'],
  ['Rohan Das',        'rohan.das@company.net'],
  ['Neha Joshi',       'neha.joshi@example.com'],
  ['Karan Malhotra',   'karan.m@enterprise.in'],
  ['Deepika Rao',      'deepika.rao@mail.com'],
  ['Arjun Iyer',       'arjun.iyer@techfirm.com'],
  ['Pooja Kapoor',     'pooja.kapoor@gmail.com'],
  ['Suresh Kumar',     'suresh.k@business.org'],
  ['Meera Reddy',      'meera.reddy@startup.io'],
  ['Aditya Gupta',     'aditya.gupta@example.com'],
  ['Kavitha Nair',     'kavitha.nair@company.co'],
  ['Sandeep Tiwari',   'sandeep.t@mail.net'],
  ['Ritu Aggarwal',    'ritu.aggarwal@outlook.com'],
  ['Harsh Mishra',     'harsh.mishra@techco.in'],
  ['Divya Choudhary',  'divya.c@enterprise.com'],
  ['Nikhil Bose',      'nikhil.bose@example.org'],
  ['Swati Kulkarni',   'swati.kulkarni@gmail.com'],
  ['Tarun Jain',       'tarun.jain@startup.net'],
  ['Rekha Pillai',     'rekha.pillai@business.in'],
  ['Mohit Saxena',     'mohit.saxena@techfirm.io'],
];

const STATUSES = ['New', 'Contacted', 'Qualified', 'Lost'] as const;
const SOURCES  = ['Website', 'Instagram', 'Referral'] as const;

const NOTES = [
  'Showed strong interest in the premium plan during the first call.',
  'Needs follow-up next week — asked for a product demo.',
  'Referred by an existing client; high buying intent.',
  'Found us via Instagram ad; interested in pricing.',
  'Wants a team plan for 10+ users.',
  'Requested a detailed PDF brochure.',
  'Currently evaluating two other competitors.',
  'Ready to sign if we offer a 15% discount.',
  'Spoke with the decision-maker directly — very promising.',
  '',   // some leads have no notes
  '',
  '',
];

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Spread createdAt across the last 90 days for realistic data
function randomDate(daysBack: number): Date {
  const now = Date.now();
  return new Date(now - Math.random() * daysBack * 24 * 60 * 60 * 1000);
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('❌  MONGODB_URI is not set in .env');
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log('✅  Connected to MongoDB');

  // ── Wipe existing data ──
  await User.deleteMany({});
  await Lead.deleteMany({});
  console.log('🗑️   Cleared existing users and leads');

  // ── Create users ──
  const createdUsers: mongoose.Document[] = [];
  for (const u of USERS) {
    const salt     = await bcrypt.genSalt(12);
    const hashed   = await bcrypt.hash(u.password, salt);
    const doc      = await User.create({ name: u.name, email: u.email, password: hashed, role: u.role as 'admin' | 'sales' });
    createdUsers.push(doc);
    console.log(`👤  Created user: ${u.email}  (${u.role})`);
  }

  // ── Create leads ──
  const leadDocs = LEAD_NAMES.map(([name, email], i) => {
    // Distribute leads across the three sales users
    const owner = createdUsers[i % createdUsers.length];
    const date  = randomDate(90);

    return {
      name,
      email,
      status:    pick(STATUSES),
      source:    pick(SOURCES),
      notes:     pick(NOTES),
      createdBy: owner._id,
      createdAt: date,
      updatedAt: date,
    };
  });

  await Lead.insertMany(leadDocs);
  console.log(`📋  Created ${leadDocs.length} leads`);

  // ── Summary ──
  console.log('\n─────────────────────────────────────');
  console.log('🌱  Seed complete!\n');
  console.log('Demo credentials:');
  console.log('  admin@demo.com   / password123  (admin)');
  console.log('  sarah@demo.com   / password123  (sales)');
  console.log('  raj@demo.com     / password123  (sales)');
  console.log('─────────────────────────────────────\n');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌  Seed failed:', err);
  process.exit(1);
});
