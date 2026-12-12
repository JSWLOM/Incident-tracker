// Fills the database with demo data: npm run seed
// Deletes ALL services and incidents first. Users are kept.
import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Service from './models/Service.js';
import Incident from './models/Incident.js';

if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to seed when NODE_ENV=production');
  process.exit(1);
}

const ago = (minutes) => new Date(Date.now() - minutes * 60000);

await connectDB(process.env.MONGO_URI);

// Updates need an author. Reuse an admin, or create a demo one.
let author = await User.findOne({ role: 'admin' });
if (!author) {
  author = await User.create({
    name: 'Demo Admin',
    email: 'admin@demo.com',
    passwordHash: await bcrypt.hash('demo12345', 10),
    role: 'admin',
  });
  console.log('Created demo admin: admin@demo.com / demo12345');
}

await Incident.deleteMany({});
await Service.deleteMany({});

const services = await Service.insertMany([
  { name: 'Payments API', description: 'Card and UPI payments' },
  { name: 'Checkout', description: 'Cart and order placement' },
  { name: 'Login API', description: 'Authentication and sessions' },
  { name: 'Search API', description: 'Product search and suggestions' },
  { name: 'Notifications', description: 'Email and push delivery' },
  { name: 'Database', description: 'Primary MongoDB cluster' },
  { name: 'Public Website', description: 'Marketing site and docs' },
]);
const id = Object.fromEntries(services.map((s) => [s.name, s._id]));

// start = minutes ago the incident began. steps = [minutes after start, status, message]
const build = ({ title, severity, services: names, start, steps }) => {
  const updates = steps.map(([offset, status, message]) => ({
    status, message, author: author._id,
    createdAt: ago(start - offset), updatedAt: ago(start - offset),
  }));
  const last = updates.at(-1);
  return {
    title, severity, status: last.status,
    services: names.map((n) => id[n]),
    updates,
    createdAt: ago(start), updatedAt: last.createdAt,
    resolvedAt: last.status === 'resolved' ? last.createdAt : undefined,
  };
};

const day = 1440;
await Incident.insertMany([
  build({ title: 'Payment failures at checkout', severity: 'critical', services: ['Payments API', 'Checkout'], start: 12,
    steps: [[0, 'investigating', 'Spike in failed payments. Investigating gateway errors.']] }),
  build({ title: 'Search results are slow', severity: 'major', services: ['Search API'], start: 95,
    steps: [[0, 'investigating', 'Search latency above 3 seconds.'],
            [35, 'identified', 'An index rebuild is competing for resources. Pausing it.']] }),
  build({ title: 'Delayed email notifications', severity: 'minor', services: ['Notifications'], start: 180,
    steps: [[0, 'investigating', 'Some emails arrive 10 minutes late.'],
            [40, 'identified', 'Queue worker was under-provisioned.'],
            [90, 'monitoring', 'Added workers. Watching queue depth.']] }),
  build({ title: 'Users cannot log in', severity: 'critical', services: ['Login API', 'Database'], start: 2 * day,
    steps: [[0, 'investigating', 'Login requests are timing out.'],
            [10, 'identified', 'Database connection pool exhausted.'],
            [25, 'monitoring', 'Pool size increased. Logins recovering.'],
            [42, 'resolved', 'Stable for 15 minutes. Incident resolved.']] }),
  build({ title: 'Orders stuck in processing', severity: 'major', services: ['Checkout'], start: 3 * day,
    steps: [[0, 'investigating', 'Orders not leaving the processing state.'],
            [30, 'identified', 'A bad deploy broke the order worker.'],
            [55, 'monitoring', 'Rolled back. Orders are flowing again.'],
            [75, 'resolved', 'Backlog cleared. Incident resolved.']] }),
  build({ title: 'Brief database slowdown', severity: 'minor', services: ['Database'], start: 5 * day,
    steps: [[0, 'investigating', 'Query times are higher than normal.'],
            [10, 'monitoring', 'A heavy report finished. Times are back to normal.'],
            [18, 'resolved', 'No further slowdowns. Resolved.']] }),
]);

console.log('Seeded 7 services and 6 incidents (3 open, 3 resolved).');
process.exit(0);