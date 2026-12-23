import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInitialSeedData } from './seed.mjs';
import { hashPassword } from './auth.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

function createDefaultUsers() {
  const seed = createInitialSeedData();
  const ngo = seed.ngos[1] || seed.ngos[0];
  return [
    {
      id: seed.volunteerProfile.id,
      name: seed.volunteerProfile.name,
      email: seed.volunteerProfile.email,
      passwordHash: hashPassword('volunteer123'),
      role: 'volunteer',
      avatar: seed.volunteerProfile.avatar,
      lastLoginAt: new Date().toISOString(),
    },
    {
      id: 'ngo-pehchaan-coord',
      name: `${ngo.name} Coordinator`,
      email: 'coordinator@pehchaanstreetschool.org',
      passwordHash: hashPassword('ngo123'),
      role: 'ngo',
      avatar: ngo.logo,
      lastLoginAt: new Date().toISOString(),
    },
    {
      id: 'admin-platform-01',
      name: 'Platform Admin',
      email: 'admin@volunteermatch.ai',
      passwordHash: hashPassword('admin123'),
      role: 'admin',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=250&auto=format&fit=crop&q=80',
      lastLoginAt: new Date().toISOString(),
    },
  ];
}

function buildInitialDb() {
  return {
    users: createDefaultUsers(),
    ...createInitialSeedData(),
  };
}

export function ensureDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    const initial = buildInitialDb();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  return readDb();
}

export function readDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    return ensureDb();
  }
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  const parsed = JSON.parse(raw);
  let migrated = false;
  if (!Array.isArray(parsed.complaints)) {
    parsed.complaints = createInitialSeedData().complaints;
    migrated = true;
  }
  if (Array.isArray(parsed.users) && !parsed.users.some(u => u.role === 'admin')) {
    const admin = createDefaultUsers().find(u => u.role === 'admin');
    if (admin) {
      parsed.users.push(admin);
      migrated = true;
    }
  }
  if (migrated) {
    writeDb(parsed);
  }
  return parsed;
}

export function writeDb(data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
  return data;
}

export function resetDbData() {
  const current = readDb();
  const fresh = {
    users: current.users && current.users.length > 0 ? current.users : createDefaultUsers(),
    ...createInitialSeedData(),
  };
  return writeDb(fresh);
}
