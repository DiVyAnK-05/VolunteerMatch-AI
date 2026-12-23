import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { ensureDb, readDb, writeDb, resetDbData } from './db.mjs';
import { hashPasswordAsync, verifyPasswordAsync, signToken, verifyToken } from './auth.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT || 4000);
const ALLOWED_ORIGINS = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map(s => s.trim())
  .filter(Boolean);
const revokedTokens = new Set();
const authAttempts = new Map();
const AUTH_WINDOW_MS = 15 * 60 * 1000;
const AUTH_MAX_ATTEMPTS = 25;

function getCorsHeaders(req) {
  const origin = req.headers.origin;
  let allowOrigin = '*';
  if (ALLOWED_ORIGINS.length > 0) {
    allowOrigin = origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  }
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    Vary: 'Origin',
  };
}

function isRateLimited(req) {
  const ip = req.headers['x-forwarded-for']?.toString().split(',')[0].trim() || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = authAttempts.get(ip);
  if (!entry || now - entry.windowStart > AUTH_WINDOW_MS) {
    authAttempts.set(ip, { windowStart: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > AUTH_MAX_ATTEMPTS;
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

function tryServeStatic(req, res, pathname) {
  if (req.method !== 'GET' || pathname.startsWith('/api/')) return false;
  if (!fs.existsSync(DIST_DIR)) return false;

  const safeRel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  let targetPath = path.resolve(DIST_DIR, safeRel);
  if (!targetPath.startsWith(DIST_DIR)) return false;

  if (!fs.existsSync(targetPath) || fs.statSync(targetPath).isDirectory()) {
    targetPath = path.join(DIST_DIR, 'index.html');
  }
  if (!fs.existsSync(targetPath)) return false;

  const ext = path.extname(targetPath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
  });
  fs.createReadStream(targetPath).pipe(res);
  return true;
}

ensureDb();

function sendJson(req, res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    ...getCorsHeaders(req),
  });
  res.end(body);
}

function requireAuth(req, res) {
  const user = getAuthUser(req);
  if (!user) {
    sendJson(req, res, 401, { error: 'Authentication required. Please sign in.' });
    return null;
  }
  return user;
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    phone: user.phone,
    interests: user.interests,
    resumeFileName: user.resumeFileName,
    ngoFocusArea: user.ngoFocusArea,
    darpanId: user.darpanId,
    fcraRegistrationNo: user.fcraRegistrationNo,
    registration12A: user.registration12A,
    lastLoginAt: user.lastLoginAt,
  };
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => {
      data += chunk;
      if (data.length > 2 * 1024 * 1024) {
        reject(new Error('Request body too large'));
      }
    });
    req.on('end', () => {
      if (!data.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(data));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function getBearerToken(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  return auth.slice(7).trim();
}

function getAuthUser(req) {
  const token = getBearerToken(req);
  if (!token || revokedTokens.has(token)) return null;
  const decoded = verifyToken(token);
  if (!decoded?.sub) return null;
  const db = readDb();
  const user = db.users.find(u => u.id === decoded.sub);
  return user ? sanitizeUser(user) : null;
}

function getPublicState(db) {
  return {
    volunteerProfile: db.volunteerProfile,
    ngos: db.ngos,
    opportunities: db.opportunities,
    applications: db.applications,
    scheduleShifts: db.scheduleShifts,
    tasks: db.tasks,
    participationHistory: db.participationHistory,
    reviews: db.reviews,
    certificates: db.certificates,
    complaints: db.complaints || [],
  };
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, getCorsHeaders(req));
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  try {
    // Health check
    if (req.method === 'GET' && pathname === '/api/health') {
      sendJson(req, res, 200, {
        ok: true,
        service: 'VolunteerMatch AI Backend',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Auth: Register
    if (req.method === 'POST' && pathname === '/api/auth/register') {
      if (isRateLimited(req)) {
        sendJson(req, res, 429, { error: 'Too many authentication attempts. Please try again later.' });
        return;
      }
      const body = await readBody(req);
      const name = String(body.name || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const role = body.role === 'ngo' ? 'ngo' : 'volunteer';
      const phone = String(body.phone || '').trim();
      const interests = Array.isArray(body.interests)
        ? body.interests.map(i => String(i).trim()).filter(Boolean)
        : [];
      const resumeFileName = body.resumeFileName ? String(body.resumeFileName).trim() : undefined;
      const resumeFileSize = Number.isFinite(Number(body.resumeFileSize)) ? Number(body.resumeFileSize) : undefined;
      const resumeDataUrl = typeof body.resumeDataUrl === 'string' && body.resumeDataUrl.length < 1_800_000
        ? body.resumeDataUrl
        : undefined;
      const ngoFocusArea = body.ngoFocusArea ? String(body.ngoFocusArea).trim() : undefined;
      const darpanId = body.darpanId ? String(body.darpanId).trim().toUpperCase() : undefined;
      const fcraRegistrationNo = body.fcraRegistrationNo ? String(body.fcraRegistrationNo).trim().toUpperCase() : undefined;
      const registration12A = body.registration12A ? String(body.registration12A).trim().toUpperCase() : undefined;

      if (!name) {
        sendJson(req, res, 400, { error: 'Please enter your full name.' });
        return;
      }
      if (!email.includes('@')) {
        sendJson(req, res, 400, { error: 'Please enter a valid email address.' });
        return;
      }
      if (password.length < 6) {
        sendJson(req, res, 400, { error: 'Password must be at least 6 characters.' });
        return;
      }
      if (role === 'ngo' && !ngoFocusArea) {
        sendJson(req, res, 400, { error: 'Please select your NGO working field / area.' });
        return;
      }
      if (role === 'ngo') {
        if (!darpanId || !/^[A-Z]{2}\/\d{4}\/\d{5,9}$/.test(darpanId)) {
          sendJson(req, res, 400, { error: 'Please enter a valid NGO Darpan ID (format: DL/2020/0254819).' });
          return;
        }
        if (fcraRegistrationNo && !/^\d{9}$/.test(fcraRegistrationNo)) {
          sendJson(req, res, 400, { error: 'FCRA Registration No. must be 9 digits (leave blank if not applicable).' });
          return;
        }
        if (!registration12A || registration12A.length < 8) {
          sendJson(req, res, 400, { error: 'Please enter a valid 12A Registration Number (at least 8 characters).' });
          return;
        }
      }

      const db = readDb();
      if (db.users.some(u => u.email.toLowerCase() === email)) {
        sendJson(req, res, 409, { error: 'An account with this email already exists. Please sign in instead.' });
        return;
      }

      const newUser = {
        id: `user-${Date.now()}`,
        name,
        email,
        passwordHash: await hashPasswordAsync(password),
        role,
        avatar: role === 'ngo' ? db.ngos[0]?.logo : db.volunteerProfile.avatar,
        phone: role === 'volunteer' ? phone || undefined : undefined,
        interests: role === 'volunteer' && interests.length > 0 ? interests : undefined,
        resumeFileName: role === 'volunteer' ? resumeFileName : undefined,
        ngoFocusArea: role === 'ngo' ? ngoFocusArea : undefined,
        darpanId: role === 'ngo' ? darpanId : undefined,
        fcraRegistrationNo: role === 'ngo' ? fcraRegistrationNo : undefined,
        registration12A: role === 'ngo' ? registration12A : undefined,
        lastLoginAt: new Date().toISOString(),
      };

      db.users.unshift(newUser);
      if (role === 'volunteer') {
        db.volunteerProfile = {
          ...db.volunteerProfile,
          name,
          email,
          ...(phone ? { phone } : {}),
          ...(interests.length > 0 ? { interests } : {}),
          ...(resumeFileName
            ? {
                resumeFileName,
                resumeFileSize,
                resumeUploadedAt: new Date().toISOString().split('T')[0],
                ...(resumeDataUrl ? { resumeDataUrl } : {}),
              }
            : {}),
        };
      } else if (role === 'ngo') {
        const newNgo = {
          id: `ngo-${Date.now()}`,
          name,
          logo: db.ngos[0]?.logo || '',
          mission: `${name} works in ${ngoFocusArea} to create measurable community impact.`,
          category: ngoFocusArea,
          location: 'New Delhi, Delhi NCR',
          verified: false,
          darpanId,
          fcraRegistrationNo,
          registration12A,
          taxExemption: registration12A ? '12A Submitted (Pending Verification)' : 'Pending Verification',
          contactEmail: email,
          phone: phone || '+91 98000 00000',
          website: 'https://volunteermatch.ai',
          rating: 5.0,
          reviewsCount: 0,
          activeOpportunitiesCount: 0,
          foundedYear: new Date().getFullYear(),
        };
        db.ngos.unshift(newNgo);
      }
      writeDb(db);

      const token = signToken({ sub: newUser.id, email: newUser.email, role: newUser.role });
      sendJson(req, res, 201, {
        token,
        user: sanitizeUser(newUser),
        ...(role === 'ngo' ? { ngo: db.ngos[0] } : {}),
      });
      return;
    }

    // Auth: Login
    if (req.method === 'POST' && pathname === '/api/auth/login') {
      if (isRateLimited(req)) {
        sendJson(req, res, 429, { error: 'Too many authentication attempts. Please try again later.' });
        return;
      }
      const body = await readBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');

      const db = readDb();
      const user = db.users.find(u => u.email.toLowerCase() === email);
      if (!user || !(await verifyPasswordAsync(password, user.passwordHash))) {
        sendJson(req, res, 401, {
          error: 'Invalid email or password. Try the demo credentials or create a new account.',
        });
        return;
      }

      user.lastLoginAt = new Date().toISOString();
      if (user.role === 'volunteer') {
        db.volunteerProfile = {
          ...db.volunteerProfile,
          name: user.name,
          email: user.email,
        };
      }
      writeDb(db);

      const token = signToken({ sub: user.id, email: user.email, role: user.role });
      sendJson(req, res, 200, { token, user: sanitizeUser(user) });
      return;
    }

    // Auth: 1-Click Demo Login
    if (req.method === 'POST' && pathname === '/api/auth/demo') {
      const body = await readBody(req);
      const role = body.role === 'ngo' ? 'ngo' : body.role === 'admin' ? 'admin' : 'volunteer';
      const db = readDb();
      const user = db.users.find(u => u.role === role) || db.users[0];
      if (!user) {
        sendJson(req, res, 404, { error: 'No demo user available.' });
        return;
      }

      user.lastLoginAt = new Date().toISOString();
      if (user.role === 'volunteer') {
        db.volunteerProfile = {
          ...db.volunteerProfile,
          name: user.name,
          email: user.email,
        };
      }
      writeDb(db);

      const token = signToken({ sub: user.id, email: user.email, role: user.role });
      sendJson(req, res, 200, { token, user: sanitizeUser(user) });
      return;
    }

    // Auth: Current Session User
    if (req.method === 'GET' && pathname === '/api/auth/me') {
      const user = getAuthUser(req);
      if (!user) {
        sendJson(req, res, 401, { error: 'Unauthorized' });
        return;
      }
      sendJson(req, res, 200, { user });
      return;
    }

    // Auth: Logout
    if (req.method === 'POST' && pathname === '/api/auth/logout') {
      const token = getBearerToken(req);
      if (token) revokedTokens.add(token);
      sendJson(req, res, 200, { ok: true });
      return;
    }

    // Public certificate verification endpoint (for QR code scanning)
    if (req.method === 'GET' && pathname.startsWith('/api/certificates/')) {
      const code = decodeURIComponent(pathname.slice('/api/certificates/'.length)).trim();
      const db = readDb();
      const cert = db.certificates.find(c => c.verificationCode === code || c.id === code);
      if (!cert) {
        sendJson(req, res, 404, { valid: false, error: 'Certificate not found for this verification code.' });
        return;
      }
      sendJson(req, res, 200, { valid: true, certificate: cert });
      return;
    }

    // Bootstrap all data
    if (req.method === 'GET' && pathname === '/api/bootstrap') {
      const db = readDb();
      sendJson(req, res, 200, getPublicState(db));
      return;
    }

    // Reset demo data (requires auth)
    if (req.method === 'POST' && pathname === '/api/reset') {
      if (!requireAuth(req, res)) return;
      const fresh = resetDbData();
      sendJson(req, res, 200, getPublicState(fresh));
      return;
    }

    // Update volunteer profile (requires auth)
    if (req.method === 'PATCH' && pathname === '/api/profile') {
      if (!requireAuth(req, res)) return;
      const updates = await readBody(req);
      const db = readDb();
      db.volunteerProfile = { ...db.volunteerProfile, ...updates };
      writeDb(db);
      sendJson(req, res, 200, { volunteerProfile: db.volunteerProfile });
      return;
    }

    // Opportunities: List / Create / Update
    if (req.method === 'GET' && pathname === '/api/opportunities') {
      const db = readDb();
      sendJson(req, res, 200, { opportunities: db.opportunities });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/opportunities') {
      if (!requireAuth(req, res)) return;
      const oppInput = await readBody(req);
      const db = readDb();
      const newOpp = {
        ...oppInput,
        id: oppInput.id || `opp-${Date.now()}`,
        spotsFilled: 0,
        status: 'open',
        createdAt: new Date().toISOString().split('T')[0],
      };
      db.opportunities.unshift(newOpp);
      writeDb(db);
      sendJson(req, res, 201, { opportunity: newOpp });
      return;
    }

    if (req.method === 'PATCH' && pathname.startsWith('/api/opportunities/')) {
      if (!requireAuth(req, res)) return;
      const oppId = pathname.split('/').pop();
      const updates = await readBody(req);
      const db = readDb();
      db.opportunities = db.opportunities.map(o => (o.id === oppId ? { ...o, ...updates } : o));
      writeDb(db);
      const updated = db.opportunities.find(o => o.id === oppId);
      sendJson(req, res, 200, { opportunity: updated });
      return;
    }

    // Applications: Apply / Update status (requires auth)
    if (req.method === 'POST' && pathname === '/api/applications') {
      if (!requireAuth(req, res)) return;
      const body = await readBody(req);
      const { application, newShift } = body;
      const db = readDb();

      const exists = db.applications.some(
        a => a.opportunityId === application.opportunityId && a.volunteerId === application.volunteerId
      );
      if (exists) {
        sendJson(req, res, 409, { error: 'Already applied to this opportunity.' });
        return;
      }

      db.applications.unshift(application);
      db.opportunities = db.opportunities.map(o => {
        if (o.id !== application.opportunityId) return o;
        return {
          ...o,
          spotsFilled: Math.min(o.spotsTotal, o.spotsFilled + 1),
          shifts: o.shifts.map(s =>
            s.id === application.assignedShiftId
              ? { ...s, enrolled: Math.min(s.capacity, s.enrolled + 1) }
              : s
          ),
        };
      });

      if (newShift) {
        db.scheduleShifts.unshift(newShift);
      }

      writeDb(db);
      sendJson(req, res, 201, {
        application,
        opportunities: db.opportunities,
        scheduleShifts: db.scheduleShifts,
      });
      return;
    }

    if (req.method === 'PATCH' && pathname.startsWith('/api/applications/')) {
      if (!requireAuth(req, res)) return;
      const appId = pathname.split('/').pop();
      const { status } = await readBody(req);
      const allowedStatuses = new Set(['pending', 'accepted', 'waitlist', 'rejected']);
      if (!allowedStatuses.has(status)) {
        sendJson(req, res, 400, { error: 'Invalid application status.' });
        return;
      }
      const db = readDb();
      db.applications = db.applications.map(a => (a.id === appId ? { ...a, status } : a));
      writeDb(db);
      sendJson(req, res, 200, { applications: db.applications });
      return;
    }

    // Schedule Shifts: Add & Check-in (requires auth)
    if (req.method === 'POST' && pathname === '/api/schedule') {
      if (!requireAuth(req, res)) return;
      const shift = await readBody(req);
      const db = readDb();
      db.scheduleShifts.unshift(shift);
      writeDb(db);
      sendJson(req, res, 201, { shift, scheduleShifts: db.scheduleShifts });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/schedule/checkin') {
      if (!requireAuth(req, res)) return;
      const { shiftId } = await readBody(req);
      const db = readDb();
      const now = new Date();
      const nowTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      let newRecord = null;

      db.scheduleShifts = db.scheduleShifts.map(s => {
        if (s.id !== shiftId) return s;
        if (s.status === 'upcoming') {
          return { ...s, status: 'checked-in', checkInTime: nowTime, checkInAt: now.toISOString() };
        }
        if (s.status === 'checked-in') {
          const checkInMs = s.checkInAt ? Date.parse(s.checkInAt) : NaN;
          let hours = 2.0;
          if (!Number.isNaN(checkInMs)) {
            const elapsedHours = (now.getTime() - checkInMs) / (1000 * 60 * 60);
            hours = Math.min(12, Math.max(0.5, Math.round(elapsedHours * 2) / 2));
          }
          newRecord = {
            id: `hist-${Date.now()}`,
            opportunityId: s.opportunityId,
            opportunityTitle: s.opportunityTitle,
            ngoName: s.ngoName,
            ngoCategory: 'Community Impact',
            completedDate: s.date,
            hoursLogged: hours,
            status: 'verified',
            role: 'Verified Shift Volunteer',
            impactMetric: 'Verified shift attendance & active community service',
            supervisorName: 'Authorized NGO Coordinator',
          };
          db.participationHistory.unshift(newRecord);
          db.volunteerProfile = {
            ...db.volunteerProfile,
            verifiedHours: Number((db.volunteerProfile.verifiedHours + hours).toFixed(1)),
            completedProjectsCount: db.volunteerProfile.completedProjectsCount + 1,
          };
          return { ...s, status: 'completed', checkOutTime: nowTime, loggedHours: hours };
        }
        return s;
      });

      writeDb(db);
      sendJson(req, res, 200, {
        scheduleShifts: db.scheduleShifts,
        participationHistory: db.participationHistory,
        volunteerProfile: db.volunteerProfile,
        newRecord,
      });
      return;
    }

    // Tasks: Create, Update Status, Delete (requires auth)
    if (req.method === 'POST' && pathname === '/api/tasks') {
      if (!requireAuth(req, res)) return;
      const taskInput = await readBody(req);
      const db = readDb();
      const newTask = {
        ...taskInput,
        id: taskInput.id || `task-${Date.now()}`,
      };
      db.tasks.unshift(newTask);
      writeDb(db);
      sendJson(req, res, 201, { task: newTask, tasks: db.tasks });
      return;
    }

    if (req.method === 'PATCH' && pathname.startsWith('/api/tasks/')) {
      if (!requireAuth(req, res)) return;
      const taskId = pathname.split('/').pop();
      const { status } = await readBody(req);
      const allowedStatuses = new Set(['todo', 'in-progress', 'review', 'done']);
      if (!allowedStatuses.has(status)) {
        sendJson(req, res, 400, { error: 'Invalid task status.' });
        return;
      }
      const db = readDb();
      db.tasks = db.tasks.map(t => (t.id === taskId ? { ...t, status } : t));
      writeDb(db);
      sendJson(req, res, 200, { tasks: db.tasks });
      return;
    }

    if (req.method === 'DELETE' && pathname.startsWith('/api/tasks/')) {
      if (!requireAuth(req, res)) return;
      const taskId = pathname.split('/').pop();
      const db = readDb();
      db.tasks = db.tasks.filter(t => t.id !== taskId);
      writeDb(db);
      sendJson(req, res, 200, { tasks: db.tasks });
      return;
    }

    // Participation Hours & Verification (self-logged starts pending until NGO verifies)
    if (req.method === 'POST' && pathname === '/api/participation') {
      if (!requireAuth(req, res)) return;
      const recordInput = await readBody(req);
      const hours = Number(recordInput.hoursLogged);
      if (!Number.isFinite(hours) || hours <= 0 || hours > 24) {
        sendJson(req, res, 400, { error: 'Hours logged must be between 0.5 and 24.' });
        return;
      }
      const db = readDb();
      const newRecord = {
        ...recordInput,
        id: recordInput.id || `hist-${Date.now()}`,
        hoursLogged: Number(hours.toFixed(1)),
        status: 'pending_verification',
      };
      db.participationHistory.unshift(newRecord);
      writeDb(db);
      sendJson(req, res, 201, {
        record: newRecord,
        participationHistory: db.participationHistory,
        volunteerProfile: db.volunteerProfile,
      });
      return;
    }

    if (req.method === 'PATCH' && pathname.startsWith('/api/participation/') && pathname.endsWith('/verify')) {
      if (!requireAuth(req, res)) return;
      const parts = pathname.split('/');
      const recordId = parts[3];
      const db = readDb();
      let updated = false;
      db.participationHistory = db.participationHistory.map(r => {
        if (r.id === recordId && r.status !== 'verified') {
          updated = true;
          db.volunteerProfile = {
            ...db.volunteerProfile,
            verifiedHours: Number((db.volunteerProfile.verifiedHours + Number(r.hoursLogged || 0)).toFixed(1)),
            completedProjectsCount: db.volunteerProfile.completedProjectsCount + 1,
          };
          return { ...r, status: 'verified' };
        }
        return r;
      });
      if (updated) {
        writeDb(db);
      }
      sendJson(req, res, 200, {
        participationHistory: db.participationHistory,
        volunteerProfile: db.volunteerProfile,
      });
      return;
    }

    // Certificates (requires auth to issue)
    if (req.method === 'POST' && pathname === '/api/certificates') {
      if (!requireAuth(req, res)) return;
      const certInput = await readBody(req);
      const db = readDb();
      const cert = certInput;
      db.certificates = [cert, ...db.certificates.filter(c => c.id !== cert.id)];
      writeDb(db);
      sendJson(req, res, 201, { certificate: cert, certificates: db.certificates });
      return;
    }

    // NGO Verification Toggle (Admin)
    if (req.method === 'PATCH' && pathname.startsWith('/api/ngos/') && pathname.endsWith('/verify')) {
      if (!requireAuth(req, res)) return;
      const parts = pathname.split('/');
      const ngoId = parts[3];
      const { verified } = await readBody(req);
      const db = readDb();
      let updatedNgo = null;
      db.ngos = db.ngos.map(n => {
        if (n.id !== ngoId) return n;
        const nextVerified = typeof verified === 'boolean' ? verified : !n.verified;
        updatedNgo = {
          ...n,
          verified: nextVerified,
          taxExemption: nextVerified && n.registration12A ? '12A Verified' : n.taxExemption,
        };
        return updatedNgo;
      });
      if (updatedNgo) {
        db.opportunities = db.opportunities.map(o =>
          o.ngoId === ngoId ? { ...o, ngoVerified: updatedNgo.verified } : o
        );
      }
      writeDb(db);
      sendJson(req, res, 200, { ngo: updatedNgo, ngos: db.ngos, opportunities: db.opportunities });
      return;
    }

    // Complaints & Issues
    if (req.method === 'GET' && pathname === '/api/complaints') {
      const db = readDb();
      sendJson(req, res, 200, { complaints: db.complaints || [] });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/complaints') {
      if (!requireAuth(req, res)) return;
      const input = await readBody(req);
      const subject = String(input.subject || '').trim();
      const description = String(input.description || '').trim();
      if (!subject || !description) {
        sendJson(req, res, 400, { error: 'Please provide both a subject and description.' });
        return;
      }
      const today = new Date().toISOString().split('T')[0];
      const db = readDb();
      const newTicket = {
        ...input,
        id: input.id || `cmp-${Date.now()}`,
        subject,
        description,
        status: 'open',
        createdAt: today,
        updatedAt: today,
      };
      db.complaints = [newTicket, ...(db.complaints || [])];
      writeDb(db);
      sendJson(req, res, 201, { complaint: newTicket, complaints: db.complaints });
      return;
    }

    if (req.method === 'PATCH' && pathname.startsWith('/api/complaints/')) {
      if (!requireAuth(req, res)) return;
      const ticketId = pathname.split('/').pop();
      const { status, adminNote } = await readBody(req);
      const allowed = new Set(['open', 'investigating', 'resolved']);
      if (status && !allowed.has(status)) {
        sendJson(req, res, 400, { error: 'Invalid complaint status.' });
        return;
      }
      const today = new Date().toISOString().split('T')[0];
      const db = readDb();
      db.complaints = (db.complaints || []).map(c =>
        c.id === ticketId
          ? {
              ...c,
              ...(status ? { status } : {}),
              ...(typeof adminNote === 'string' ? { adminNote } : {}),
              updatedAt: today,
            }
          : c
      );
      writeDb(db);
      sendJson(req, res, 200, { complaints: db.complaints });
      return;
    }

    // Reviews (requires auth)
    if (req.method === 'POST' && pathname === '/api/reviews') {
      if (!requireAuth(req, res)) return;
      const reviewInput = await readBody(req);
      const db = readDb();
      const newReview = {
        ...reviewInput,
        id: reviewInput.id || `rev-${Date.now()}`,
        date: reviewInput.date || new Date().toISOString().split('T')[0],
      };
      db.reviews.unshift(newReview);
      writeDb(db);
      sendJson(req, res, 201, { review: newReview, reviews: db.reviews });
      return;
    }

    if (tryServeStatic(req, res, pathname)) {
      return;
    }

    sendJson(req, res, 404, { error: `Route not found: ${req.method} ${pathname}` });
  } catch (err) {
    sendJson(req, res, 500, { error: err instanceof Error ? err.message : 'Internal Server Error' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`VolunteerMatch AI Backend listening on http://localhost:${PORT}`);
});
