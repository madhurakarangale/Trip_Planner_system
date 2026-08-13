import { getLocalDB, saveLocalDB } from './storage';

const getAuthHeader = () => {
  const token = localStorage.getItem('tp_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Check if Express REST server is reachable
let isServerAvailable = null;

const checkServerHealth = async () => {
  if (isServerAvailable !== null) return isServerAvailable;
  try {
    const res = await fetch('/api/health', { method: 'GET' });
    isServerAvailable = res.ok;
  } catch (err) {
    isServerAvailable = false;
  }
  return isServerAvailable;
};

export const api = {
  // Trips CRUD
  getTrips: async () => {
    if (await checkServerHealth()) {
      const res = await fetch('/api/trips', { headers: getAuthHeader() });
      if (!res.ok) throw new Error('Failed to fetch trips from server');
      return res.json();
    }
    const db = getLocalDB();
    const token = localStorage.getItem('tp_token');
    const currentUser = JSON.parse(localStorage.getItem('tp_user') || '{}');
    if (currentUser.role === 'admin') return db.trips;
    return db.trips.filter(t => t.userId === currentUser.id);
  },

  createTrip: async (tripData) => {
    if (await checkServerHealth()) {
      const res = await fetch('/api/trips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify(tripData),
      });
      if (!res.ok) throw new Error('Failed to create trip');
      return res.json();
    }
    const db = getLocalDB();
    const currentUser = JSON.parse(localStorage.getItem('tp_user') || '{}');
    const newTrip = {
      id: `trip-${Date.now()}`,
      userId: currentUser.id || 'usr-1',
      ...tripData,
      budget: Number(tripData.budget) || 0,
      createdAt: new Date().toISOString()
    };
    db.trips.push(newTrip);
    saveLocalDB(db);
    return newTrip;
  },

  updateTrip: async (id, tripData) => {
    if (await checkServerHealth()) {
      const res = await fetch(`/api/trips/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify(tripData),
      });
      if (!res.ok) throw new Error('Failed to update trip');
      return res.json();
    }
    const db = getLocalDB();
    const idx = db.trips.findIndex(t => t.id === id);
    if (idx !== -1) {
      db.trips[idx] = { ...db.trips[idx], ...tripData, budget: Number(tripData.budget) };
      saveLocalDB(db);
      return db.trips[idx];
    }
    throw new Error('Trip not found');
  },

  deleteTrip: async (id) => {
    if (await checkServerHealth()) {
      const res = await fetch(`/api/trips/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader(),
      });
      if (!res.ok) throw new Error('Failed to delete trip');
      return res.json();
    }
    const db = getLocalDB();
    db.trips = db.trips.filter(t => t.id !== id);
    db.expenses = db.expenses.filter(e => e.tripId !== id);
    db.bookings = db.bookings.filter(b => b.tripId !== id);
    saveLocalDB(db);
    return { message: 'Trip deleted' };
  },

  // Expenses CRUD
  getExpenses: async (tripId = null) => {
    if (await checkServerHealth()) {
      const url = tripId ? `/api/expenses?tripId=${tripId}` : '/api/expenses';
      const res = await fetch(url, { headers: getAuthHeader() });
      if (!res.ok) throw new Error('Failed to fetch expenses');
      return res.json();
    }
    const db = getLocalDB();
    let exps = db.expenses;
    if (tripId) exps = exps.filter(e => e.tripId === tripId);
    return exps;
  },

  createExpense: async (expenseData) => {
    if (await checkServerHealth()) {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify(expenseData),
      });
      if (!res.ok) throw new Error('Failed to record expense');
      return res.json();
    }
    const db = getLocalDB();
    const currentUser = JSON.parse(localStorage.getItem('tp_user') || '{}');
    const newExp = {
      id: `exp-${Date.now()}`,
      userId: currentUser.id || 'usr-1',
      ...expenseData,
      amount: Number(expenseData.amount)
    };
    db.expenses.push(newExp);
    saveLocalDB(db);
    return newExp;
  },

  updateExpense: async (id, expenseData) => {
    if (await checkServerHealth()) {
      const res = await fetch(`/api/expenses/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify(expenseData),
      });
      if (!res.ok) throw new Error('Failed to update expense');
      return res.json();
    }
    const db = getLocalDB();
    const idx = db.expenses.findIndex(e => e.id === id);
    if (idx !== -1) {
      db.expenses[idx] = { ...db.expenses[idx], ...expenseData, amount: Number(expenseData.amount) };
      saveLocalDB(db);
      return db.expenses[idx];
    }
    throw new Error('Expense not found');
  },

  deleteExpense: async (id) => {
    if (await checkServerHealth()) {
      const res = await fetch(`/api/expenses/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader(),
      });
      if (!res.ok) throw new Error('Failed to delete expense');
      return res.json();
    }
    const db = getLocalDB();
    db.expenses = db.expenses.filter(e => e.id !== id);
    saveLocalDB(db);
    return { message: 'Expense deleted' };
  },

  // Bookings CRUD
  getBookings: async (tripId = null) => {
    if (await checkServerHealth()) {
      const url = tripId ? `/api/bookings?tripId=${tripId}` : '/api/bookings';
      const res = await fetch(url, { headers: getAuthHeader() });
      if (!res.ok) throw new Error('Failed to fetch bookings');
      return res.json();
    }
    const db = getLocalDB();
    let bks = db.bookings;
    if (tripId) bks = bks.filter(b => b.tripId === tripId);
    return bks;
  },

  createBooking: async (bookingData) => {
    if (await checkServerHealth()) {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify(bookingData),
      });
      if (!res.ok) throw new Error('Failed to process booking');
      return res.json();
    }
    const db = getLocalDB();
    const currentUser = JSON.parse(localStorage.getItem('tp_user') || '{}');
    const randomCode = `${bookingData.serviceType.substring(0, 2).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newBk = {
      id: `bk-${Date.now()}`,
      userId: currentUser.id || 'usr-1',
      ...bookingData,
      amount: Number(bookingData.amount),
      status: 'Confirmed',
      confirmationCode: randomCode
    };
    db.bookings.push(newBk);

    if (bookingData.tripId) {
      db.expenses.push({
        id: `exp-auto-${Date.now()}`,
        userId: currentUser.id || 'usr-1',
        tripId: bookingData.tripId,
        title: `${bookingData.serviceType} Booking: ${bookingData.serviceName}`,
        category: bookingData.serviceType === 'Hotel' ? 'Stay' : bookingData.serviceType === 'Activity' ? 'Activities' : 'Transport',
        amount: Number(bookingData.amount),
        date: bookingData.bookingDate || new Date().toISOString().split('T')[0],
        notes: `Auto-logged from booking ${randomCode}`
      });
    }

    saveLocalDB(db);
    return newBk;
  },

  deleteBooking: async (id) => {
    if (await checkServerHealth()) {
      const res = await fetch(`/api/bookings/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader(),
      });
      if (!res.ok) throw new Error('Failed to cancel booking');
      return res.json();
    }
    const db = getLocalDB();
    db.bookings = db.bookings.filter(b => b.id !== id);
    saveLocalDB(db);
    return { message: 'Booking cancelled' };
  },

  // Destinations & Recommendations
  getDestinations: async (params = {}) => {
    if (await checkServerHealth()) {
      const queryStr = new URLSearchParams(params).toString();
      const url = queryStr ? `/api/destinations?${queryStr}` : '/api/destinations';
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to search destinations');
      return res.json();
    }
    const db = getLocalDB();
    let res = db.destinations;
    if (params.query) {
      const q = params.query.toLowerCase();
      res = res.filter(d => d.name.toLowerCase().includes(q) || d.country.toLowerCase().includes(q));
    }
    if (params.category && params.category !== 'All') {
      res = res.filter(d => d.category.toLowerCase().includes(params.category.toLowerCase()));
    }
    if (params.vibe && params.vibe !== 'All') {
      res = res.filter(d => d.vibe.toLowerCase() === params.vibe.toLowerCase());
    }
    return res;
  },

  createDestination: async (destData) => {
    if (await checkServerHealth()) {
      const res = await fetch('/api/destinations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify(destData),
      });
      if (!res.ok) throw new Error('Failed to create destination');
      return res.json();
    }
    const db = getLocalDB();
    const newDest = {
      id: `dest-${Date.now()}`,
      ...destData,
      topAttractions: typeof destData.topAttractions === 'string' ? destData.topAttractions.split(',') : destData.topAttractions
    };
    db.destinations.push(newDest);
    saveLocalDB(db);
    return newDest;
  },

  deleteDestination: async (id) => {
    if (await checkServerHealth()) {
      const res = await fetch(`/api/destinations/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader(),
      });
      if (!res.ok) throw new Error('Failed to delete destination');
      return res.json();
    }
    const db = getLocalDB();
    db.destinations = db.destinations.filter(d => d.id !== id);
    saveLocalDB(db);
    return { message: 'Destination deleted' };
  },

  // Admin APIs
  getAdminStats: async () => {
    if (await checkServerHealth()) {
      const res = await fetch('/api/admin/stats', { headers: getAuthHeader() });
      if (!res.ok) throw new Error('Failed to fetch admin stats');
      return res.json();
    }
    const db = getLocalDB();
    return {
      totalUsers: db.users.length,
      totalTrips: db.trips.length,
      totalBookings: db.bookings.length,
      totalExpensesLogged: db.expenses.reduce((acc, curr) => acc + curr.amount, 0),
      totalDestinations: db.destinations.length
    };
  },

  getAdminUsers: async () => {
    if (await checkServerHealth()) {
      const res = await fetch('/api/admin/users', { headers: getAuthHeader() });
      if (!res.ok) throw new Error('Failed to fetch users');
      return res.json();
    }
    const db = getLocalDB();
    return db.users;
  },

  deleteAdminUser: async (id) => {
    if (await checkServerHealth()) {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader(),
      });
      if (!res.ok) throw new Error('Failed to delete user');
      return res.json();
    }
    const db = getLocalDB();
    db.users = db.users.filter(u => u.id !== id);
    saveLocalDB(db);
    return { message: 'User deleted' };
  }
};
