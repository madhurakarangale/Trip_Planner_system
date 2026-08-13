import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'db.json');
const JWT_SECRET = process.env.JWT_SECRET || 'smart-travel-planner-super-secret-key-2026';

const app = express();
app.use(cors());
app.use(express.json());

// Helper functions for JSON DB atomic operations
async function readDB() {
  try {
    const data = await fs.readFile(DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading JSON DB:', error);
    return { users: [], destinations: [], trips: [], expenses: [], bookings: [] };
  }
}

async function writeDB(data) {
  try {
    await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing JSON DB:', error);
    throw error;
  }
}

// Health Check Endpoint for Deployment Probe
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', system: 'Smart Travel Planner REST API', timestamp: new Date().toISOString() });
});

// Authentication Middleware
const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization header missing or invalid' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const db = await readDB();
    const user = db.users.find(u => u.id === decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const requireAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied: Administrator privileges required' });
  }
};

// ==================== AUTH ROUTES ====================

// POST /api/auth/register
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required' });
  }

  const db = await readDB();
  const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ message: 'User with this email already exists' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = {
    id: `usr-${Date.now()}`,
    name,
    email: email.toLowerCase(),
    password: hashedPassword,
    plainPassword: password,
    role: role === 'admin' ? 'admin' : 'traveler',
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  await writeDB(db);

  const token = jwt.sign({ id: newUser.id, role: newUser.role }, JWT_SECRET, { expiresIn: '7d' });
  const { password: _, ...userWithoutPassword } = newUser;

  res.status(201).json({
    user: userWithoutPassword,
    token
  });
});

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const db = await readDB();
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(400).json({ message: 'Invalid credentials' });
  }

  let match = await bcrypt.compare(password, user.password);
  if (!match && user.plainPassword && user.plainPassword === password) {
    match = true;
  }

  if (!match) {
    return res.status(400).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  const { password: _, ...userWithoutPassword } = user;

  res.json({
    user: userWithoutPassword,
    token
  });
});

// GET /api/auth/me
app.get('/api/auth/me', authenticate, (req, res) => {
  const { password, ...userWithoutPassword } = req.user;
  res.json(userWithoutPassword);
});

// ==================== TRIPS CRUD ROUTES ====================

app.get('/api/trips', authenticate, async (req, res) => {
  const db = await readDB();
  let userTrips = db.trips;
  if (req.user.role !== 'admin') {
    userTrips = db.trips.filter(t => t.userId === req.user.id);
  }
  res.json(userTrips);
});

app.post('/api/trips', authenticate, async (req, res) => {
  const { title, destination, startDate, endDate, budget, notes, status } = req.body;
  if (!title || !destination || !startDate || !endDate) {
    return res.status(400).json({ message: 'Title, destination, start date, and end date are required' });
  }

  const db = await readDB();
  const newTrip = {
    id: `trip-${Date.now()}`,
    userId: req.user.id,
    title,
    destination,
    startDate,
    endDate,
    budget: Number(budget) || 0,
    status: status || 'Upcoming',
    notes: notes || '',
    createdAt: new Date().toISOString()
  };

  db.trips.push(newTrip);
  await writeDB(db);
  res.status(201).json(newTrip);
});

app.put('/api/trips/:id', authenticate, async (req, res) => {
  const { id } = req.params;
  const db = await readDB();
  const tripIndex = db.trips.findIndex(t => t.id === id);

  if (tripIndex === -1) {
    return res.status(404).json({ message: 'Trip not found' });
  }

  const existingTrip = db.trips[tripIndex];
  if (req.user.role !== 'admin' && existingTrip.userId !== req.user.id) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const updatedTrip = {
    ...existingTrip,
    ...req.body,
    budget: req.body.budget !== undefined ? Number(req.body.budget) : existingTrip.budget
  };

  db.trips[tripIndex] = updatedTrip;
  await writeDB(db);
  res.json(updatedTrip);
});

app.delete('/api/trips/:id', authenticate, async (req, res) => {
  const { id } = req.params;
  const db = await readDB();
  const trip = db.trips.find(t => t.id === id);

  if (!trip) {
    return res.status(404).json({ message: 'Trip not found' });
  }

  if (req.user.role !== 'admin' && trip.userId !== req.user.id) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  db.trips = db.trips.filter(t => t.id !== id);
  db.expenses = db.expenses.filter(e => e.tripId !== id);
  db.bookings = db.bookings.filter(b => b.tripId !== id);

  await writeDB(db);
  res.json({ message: 'Trip and associated data deleted successfully' });
});

// ==================== EXPENSES CRUD ROUTES ====================

app.get('/api/expenses', authenticate, async (req, res) => {
  const { tripId } = req.query;
  const db = await readDB();
  let expenses = db.expenses;

  if (req.user.role !== 'admin') {
    expenses = expenses.filter(e => e.userId === req.user.id);
  }

  if (tripId) {
    expenses = expenses.filter(e => e.tripId === tripId);
  }

  res.json(expenses);
});

app.post('/api/expenses', authenticate, async (req, res) => {
  const { tripId, title, category, amount, date, notes } = req.body;
  if (!tripId || !title || !category || !amount) {
    return res.status(400).json({ message: 'Trip, title, category, and amount are required' });
  }

  const db = await readDB();
  const newExpense = {
    id: `exp-${Date.now()}`,
    userId: req.user.id,
    tripId,
    title,
    category: category || 'Misc',
    amount: Number(amount),
    date: date || new Date().toISOString().split('T')[0],
    notes: notes || ''
  };

  db.expenses.push(newExpense);
  await writeDB(db);
  res.status(201).json(newExpense);
});

app.put('/api/expenses/:id', authenticate, async (req, res) => {
  const { id } = req.params;
  const db = await readDB();
  const idx = db.expenses.findIndex(e => e.id === id);

  if (idx === -1) {
    return res.status(404).json({ message: 'Expense not found' });
  }

  if (req.user.role !== 'admin' && db.expenses[idx].userId !== req.user.id) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  db.expenses[idx] = {
    ...db.expenses[idx],
    ...req.body,
    amount: req.body.amount !== undefined ? Number(req.body.amount) : db.expenses[idx].amount
  };

  await writeDB(db);
  res.json(db.expenses[idx]);
});

app.delete('/api/expenses/:id', authenticate, async (req, res) => {
  const { id } = req.params;
  const db = await readDB();
  const exp = db.expenses.find(e => e.id === id);

  if (!exp) {
    return res.status(404).json({ message: 'Expense not found' });
  }

  if (req.user.role !== 'admin' && exp.userId !== req.user.id) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  db.expenses = db.expenses.filter(e => e.id !== id);
  await writeDB(db);
  res.json({ message: 'Expense deleted successfully' });
});

// ==================== BOOKINGS CRUD ROUTES ====================

app.get('/api/bookings', authenticate, async (req, res) => {
  const { tripId } = req.query;
  const db = await readDB();
  let bookings = db.bookings;

  if (req.user.role !== 'admin') {
    bookings = bookings.filter(b => b.userId === req.user.id);
  }

  if (tripId) {
    bookings = bookings.filter(b => b.tripId === tripId);
  }

  res.json(bookings);
});

app.post('/api/bookings', authenticate, async (req, res) => {
  const { tripId, serviceType, serviceName, location, bookingDate, amount, details } = req.body;
  if (!serviceType || !serviceName || !amount) {
    return res.status(400).json({ message: 'Service type, service name, and amount are required' });
  }

  const db = await readDB();
  const randomCode = `${serviceType.substring(0, 2).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const newBooking = {
    id: `bk-${Date.now()}`,
    userId: req.user.id,
    tripId: tripId || null,
    serviceType: serviceType || 'Hotel',
    serviceName,
    location: location || 'Destination',
    bookingDate: bookingDate || new Date().toISOString().split('T')[0],
    amount: Number(amount),
    status: 'Confirmed',
    confirmationCode: randomCode,
    details: details || 'Instant Confirmation Generated'
  };

  db.bookings.push(newBooking);

  if (tripId) {
    const autoExpense = {
      id: `exp-auto-${Date.now()}`,
      userId: req.user.id,
      tripId,
      title: `${serviceType} Booking: ${serviceName}`,
      category: serviceType === 'Hotel' ? 'Stay' : serviceType === 'Activity' ? 'Activities' : 'Transport',
      amount: Number(amount),
      date: bookingDate || new Date().toISOString().split('T')[0],
      notes: `Auto-logged from booking ${randomCode}`
    };
    db.expenses.push(autoExpense);
  }

  await writeDB(db);
  res.status(201).json(newBooking);
});

app.put('/api/bookings/:id', authenticate, async (req, res) => {
  const { id } = req.params;
  const db = await readDB();
  const idx = db.bookings.findIndex(b => b.id === id);

  if (idx === -1) {
    return res.status(404).json({ message: 'Booking not found' });
  }

  if (req.user.role !== 'admin' && db.bookings[idx].userId !== req.user.id) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  db.bookings[idx] = {
    ...db.bookings[idx],
    ...req.body,
    amount: req.body.amount !== undefined ? Number(req.body.amount) : db.bookings[idx].amount
  };

  await writeDB(db);
  res.json(db.bookings[idx]);
});

app.delete('/api/bookings/:id', authenticate, async (req, res) => {
  const { id } = req.params;
  const db = await readDB();
  const bk = db.bookings.find(b => b.id === id);

  if (!bk) {
    return res.status(404).json({ message: 'Booking not found' });
  }

  if (req.user.role !== 'admin' && bk.userId !== req.user.id) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  db.bookings = db.bookings.filter(b => b.id !== id);
  await writeDB(db);
  res.json({ message: 'Booking cancelled/deleted successfully' });
});

// ==================== DESTINATIONS & RECOMMENDATIONS ====================

app.get('/api/destinations', async (req, res) => {
  const { query, category, maxBudget, vibe } = req.query;
  const db = await readDB();
  let results = db.destinations;

  if (query) {
    const q = query.toLowerCase();
    results = results.filter(d => 
      d.name.toLowerCase().includes(q) || 
      d.country.toLowerCase().includes(q) ||
      d.description.toLowerCase().includes(q) ||
      d.topAttractions.some(a => a.toLowerCase().includes(q))
    );
  }

  if (category && category !== 'All') {
    results = results.filter(d => d.category.toLowerCase().includes(category.toLowerCase()));
  }

  if (vibe && vibe !== 'All') {
    results = results.filter(d => d.vibe.toLowerCase() === vibe.toLowerCase());
  }

  if (maxBudget) {
    const limit = Number(maxBudget);
    results = results.filter(d => d.estimatedCostPerDay * 5 <= limit);
  }

  res.json(results);
});

app.post('/api/destinations', authenticate, requireAdmin, async (req, res) => {
  const { name, country, category, description, rating, priceRange, estimatedCostPerDay, vibe, image, topAttractions, lat, lng } = req.body;
  if (!name || !country || !description) {
    return res.status(400).json({ message: 'Name, country, and description are required' });
  }

  const db = await readDB();
  const newDest = {
    id: `dest-${Date.now()}`,
    name,
    country,
    category: category || 'General Travel',
    description,
    rating: Number(rating) || 4.5,
    priceRange: priceRange || '$$$',
    estimatedCostPerDay: Number(estimatedCostPerDay) || 150,
    vibe: vibe || 'Popular',
    image: image || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=600&auto=format&fit=crop&q=80',
    lat: Number(lat) || 0,
    lng: Number(lng) || 0,
    topAttractions: Array.isArray(topAttractions) ? topAttractions : (topAttractions ? topAttractions.split(',') : ['City Tour'])
  };

  db.destinations.push(newDest);
  await writeDB(db);
  res.status(201).json(newDest);
});

app.put('/api/destinations/:id', authenticate, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const db = await readDB();
  const idx = db.destinations.findIndex(d => d.id === id);

  if (idx === -1) {
    return res.status(404).json({ message: 'Destination not found' });
  }

  db.destinations[idx] = {
    ...db.destinations[idx],
    ...req.body
  };

  await writeDB(db);
  res.json(db.destinations[idx]);
});

app.delete('/api/destinations/:id', authenticate, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const db = await readDB();
  db.destinations = db.destinations.filter(d => d.id !== id);
  await writeDB(db);
  res.json({ message: 'Destination deleted successfully' });
});

// ==================== ADMIN DASHBOARD ROUTES ====================

app.get('/api/admin/users', authenticate, requireAdmin, async (req, res) => {
  const db = await readDB();
  const safeUsers = db.users.map(({ password, ...u }) => u);
  res.json(safeUsers);
});

app.delete('/api/admin/users/:id', authenticate, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const db = await readDB();
  
  if (id === req.user.id) {
    return res.status(400).json({ message: 'Cannot delete your own admin account' });
  }

  db.users = db.users.filter(u => u.id !== id);
  db.trips = db.trips.filter(t => t.userId !== id);
  db.expenses = db.expenses.filter(e => e.userId !== id);
  db.bookings = db.bookings.filter(b => b.userId !== id);

  await writeDB(db);
  res.json({ message: 'User and all user data deleted successfully' });
});

app.get('/api/admin/stats', authenticate, requireAdmin, async (req, res) => {
  const db = await readDB();
  const totalUsers = db.users.length;
  const totalTrips = db.trips.length;
  const totalBookings = db.bookings.length;
  const totalExpensesLogged = db.expenses.reduce((acc, curr) => acc + (curr.amount || 0), 0);

  res.json({
    totalUsers,
    totalTrips,
    totalBookings,
    totalExpensesLogged,
    totalDestinations: db.destinations.length
  });
});

// Serve frontend static build files in production mode
const distPath = path.join(__dirname, '../dist');
app.use(express.static(distPath));

app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(distPath, 'index.html'), (err) => {
      if (err) {
        res.status(404).send('Static build file not found. Run npm run build first.');
      }
    });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Smart Travel Planner REST Server listening on http://localhost:${PORT}`);
});
