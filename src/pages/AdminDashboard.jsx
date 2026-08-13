import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Modal } from '../components/Modal';
import { 
  ShieldCheck, 
  Users, 
  Compass, 
  DollarSign, 
  MapPin, 
  Trash2, 
  Plus, 
  Lock, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';

export const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [isAddDestModalOpen, setIsAddDestModalOpen] = useState(false);
  const [destForm, setDestForm] = useState({
    name: '',
    country: '',
    category: 'Culture & Romantic',
    description: '',
    rating: 4.8,
    priceRange: '$$$',
    estimatedCostPerDay: 200,
    vibe: 'Romantic',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&auto=format&fit=crop&q=80',
    topAttractions: 'City Tour, Local Museums, Historic Square',
    lat: 48.8566,
    lng: 2.3522
  });

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAdminData();
    }
  }, [user]);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [statsData, usersData, destsData] = await Promise.all([
        api.getAdminStats(),
        api.getAdminUsers(),
        api.getDestinations()
      ]);
      setStats(statsData);
      setUsersList(usersData);
      setDestinations(destsData);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Delete this user account and all their trips/expenses?')) return;
    try {
      await api.deleteAdminUser(userId);
      fetchAdminData();
    } catch (err) {
      alert(err.message || 'Failed to delete user');
    }
  };

  const handleAddDestination = async (e) => {
    e.preventDefault();
    try {
      await api.createDestination(destForm);
      setIsAddDestModalOpen(false);
      fetchAdminData();
    } catch (err) {
      alert(err.message || 'Failed to add destination');
    }
  };

  const handleDeleteDestination = async (destId) => {
    if (!window.confirm('Remove destination from public catalog?')) return;
    try {
      await api.deleteDestination(destId);
      fetchAdminData();
    } catch (err) {
      alert(err.message || 'Failed to delete destination');
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto my-20 p-8 glass-panel rounded-3xl text-center space-y-4 border border-rose-500/30">
        <AlertCircle className="w-12 h-12 mx-auto text-rose-500" />
        <h2 className="text-xl font-bold text-white">Access Restricted</h2>
        <p className="text-sm text-slate-400">
          Administrative functions are restricted to authorized administrators (SRS 5.5).
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-purple-500/30 bg-gradient-to-r from-slate-900 via-purple-950/40 to-slate-900 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/40 uppercase tracking-wider">
            Administrator Portal
          </span>
          <h1 className="text-3xl font-extrabold text-white mt-2 flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-purple-400" /> System Control & Content Management
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Maintain registered user accounts, manage destination catalog, and inspect platform analytics.
          </p>
        </div>

        <button
          onClick={() => setIsAddDestModalOpen(true)}
          className="btn-primary bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 px-5 py-3 rounded-xl flex items-center gap-2 shadow-lg shadow-purple-600/30 whitespace-nowrap"
        >
          <Plus className="w-5 h-5" />
          Add Destination Catalog
        </button>
      </div>

      {/* Metrics Row */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="glass-card p-5 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Users</span>
              <Users className="w-5 h-5 text-purple-400" />
            </div>
            <p className="text-3xl font-extrabold text-white mt-2">{stats.totalUsers}</p>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">System Trips</span>
              <Compass className="w-5 h-5 text-sky-400" />
            </div>
            <p className="text-3xl font-extrabold text-white mt-2">{stats.totalTrips}</p>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Bookings Logged</span>
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>
            <p className="text-3xl font-extrabold text-white mt-2">{stats.totalBookings}</p>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Spent</span>
              <DollarSign className="w-5 h-5 text-amber-400" />
            </div>
            <p className="text-3xl font-extrabold text-white mt-2">${stats.totalExpensesLogged.toLocaleString()}</p>
          </div>
        </div>
      )}

      {/* Section 1: User Account Administration */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Users className="w-5 h-5 text-purple-400" /> Registered Users Management (CRUD)
        </h2>

        {loading ? (
          <div className="p-8 text-center text-slate-400">Loading user records...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="text-xs uppercase bg-slate-900/80 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 rounded-l-xl">User Profile</th>
                  <th className="px-4 py-3">Email Address</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Joined Date</th>
                  <th className="px-4 py-3 text-right rounded-r-xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {usersList.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3.5 font-bold text-white flex items-center gap-3">
                      <img
                        src={u.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.name}`}
                        alt={u.name}
                        className="w-8 h-8 rounded-full border border-sky-500/40"
                      />
                      {u.name}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-400">{u.email}</td>
                    <td className="px-4 py-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                        u.role === 'admin'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          : 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-400">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {u.id !== user.id && (
                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Section 2: Destination Catalog Management */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <MapPin className="w-5 h-5 text-sky-400" /> Destination Catalog Administration
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {destinations.map((dest) => (
            <div key={dest.id} className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <img src={dest.image} alt={dest.name} className="w-12 h-12 rounded-xl object-cover" />
                <div>
                  <h4 className="font-bold text-white text-sm">{dest.name}, {dest.country}</h4>
                  <p className="text-xs text-slate-400">{dest.category} • ${dest.estimatedCostPerDay}/day</p>
                </div>
              </div>

              <button
                onClick={() => handleDeleteDestination(dest.id)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ADD DESTINATION MODAL */}
      <Modal
        isOpen={isAddDestModalOpen}
        onClose={() => setIsAddDestModalOpen(false)}
        title="Add New Destination to Catalog"
      >
        <form onSubmit={handleAddDestination} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Destination City
              </label>
              <input
                type="text"
                required
                value={destForm.name}
                onChange={(e) => setDestForm({ ...destForm, name: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                placeholder="e.g. Barcelona"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Country
              </label>
              <input
                type="text"
                required
                value={destForm.country}
                onChange={(e) => setDestForm({ ...destForm, country: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                placeholder="Spain"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Category
              </label>
              <input
                type="text"
                required
                value={destForm.category}
                onChange={(e) => setDestForm({ ...destForm, category: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Est. Daily Cost ($)
              </label>
              <input
                type="number"
                required
                value={destForm.estimatedCostPerDay}
                onChange={(e) => setDestForm({ ...destForm, estimatedCostPerDay: Number(e.target.value) })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Description
            </label>
            <textarea
              rows="3"
              required
              value={destForm.description}
              onChange={(e) => setDestForm({ ...destForm, description: e.target.value })}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            ></textarea>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Top Attractions (Comma separated)
            </label>
            <input
              type="text"
              required
              value={destForm.topAttractions}
              onChange={(e) => setDestForm({ ...destForm, topAttractions: e.target.value })}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsAddDestModalOpen(false)}
              className="btn-secondary px-4 py-2 rounded-xl text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary bg-purple-600 hover:bg-purple-700 px-5 py-2 rounded-xl text-sm font-semibold"
            >
              Publish to JSON Catalog
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
