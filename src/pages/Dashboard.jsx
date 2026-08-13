import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Modal } from '../components/Modal';
import { InteractiveMap } from '../components/InteractiveMap';
import { 
  Compass, 
  Plus, 
  Calendar, 
  DollarSign, 
  MapPin, 
  Edit3, 
  Trash2, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  TrendingUp,
  Briefcase
} from 'lucide-react';

export const Dashboard = () => {
  const { user } = useAuth();
  const [trips, setTrips] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState(null);

  // Trip form state
  const [formData, setFormData] = useState({
    title: '',
    destination: 'Paris',
    startDate: '',
    endDate: '',
    budget: 2000,
    notes: '',
    status: 'Upcoming'
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [tripsData, expensesData, bookingsData, destsData] = await Promise.all([
        api.getTrips(),
        api.getExpenses(),
        api.getBookings(),
        api.getDestinations()
      ]);

      setTrips(tripsData);
      setExpenses(expensesData);
      setBookings(bookingsData);
      setDestinations(destsData);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createTrip(formData);
      setIsCreateModalOpen(false);
      resetForm();
      fetchDashboardData();
    } catch (err) {
      alert(err.message || 'Error creating trip');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTrip) return;
    try {
      await api.updateTrip(selectedTrip.id, formData);
      setIsEditModalOpen(false);
      setSelectedTrip(null);
      resetForm();
      fetchDashboardData();
    } catch (err) {
      alert(err.message || 'Error updating trip');
    }
  };

  const handleDeleteTrip = async (id) => {
    if (!window.confirm('Are you sure you want to delete this trip and all its logged expenses/bookings?')) return;
    try {
      await api.deleteTrip(id);
      fetchDashboardData();
    } catch (err) {
      alert(err.message || 'Error deleting trip');
    }
  };

  const openEditModal = (trip) => {
    setSelectedTrip(trip);
    setFormData({
      title: trip.title,
      destination: trip.destination,
      startDate: trip.startDate,
      endDate: trip.endDate,
      budget: trip.budget,
      notes: trip.notes || '',
      status: trip.status
    });
    setIsEditModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      destination: 'Paris',
      startDate: '',
      endDate: '',
      budget: 2000,
      notes: '',
      status: 'Upcoming'
    });
  };

  const totalSpent = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const totalBudget = trips.reduce((acc, curr) => acc + curr.budget, 0);

  // Map trips to destination locations
  const activeTripLocations = destinations.filter(d => 
    trips.some(t => t.destination.toLowerCase() === d.name.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 bg-gradient-to-r from-slate-900 via-sky-950/40 to-slate-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-400 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> Traveler Control Center
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Hello, {user?.name || 'Traveler'}!
          </h1>
          <p className="text-slate-400 text-sm max-w-xl">
            Plan new travel itineraries, manage bookings, track expenses, and discover places all in one place.
          </p>
        </div>

        <button
          onClick={() => { resetForm(); setIsCreateModalOpen(true); }}
          className="btn-primary px-5 py-3 rounded-xl flex items-center gap-2 shadow-lg shadow-sky-600/30 whitespace-nowrap z-10"
        >
          <Plus className="w-5 h-5" />
          Create New Trip
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-card p-5 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Trips</span>
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white mt-2">{trips.length}</p>
          <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-sky-400" />
            {trips.filter(t => t.status === 'Upcoming').length} Upcoming itineraries
          </p>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Expenses</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white mt-2">${totalSpent.toLocaleString()}</p>
          <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            Budget Target: ${totalBudget.toLocaleString()}
          </p>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Bookings</span>
            <div className="w-10 h-10 rounded-xl bg-violet-500/20 text-violet-400 flex items-center justify-center">
              <Briefcase className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white mt-2">{bookings.length}</p>
          <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-violet-400" />
            Hotels, Flights & Tours
          </p>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Destinations Saved</span>
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white mt-2">{destinations.length}</p>
          <Link to="/destinations" className="text-xs text-sky-400 hover:underline mt-1 block">
            Explore Place Recommendations &rarr;
          </Link>
        </div>
      </div>

      {/* Interactive Map Visualizer */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-sky-400" /> Your Destinations Map
            </h2>
            <p className="text-xs text-slate-400">Explore interactive pins of your planned trips and popular spots</p>
          </div>
          <Link to="/destinations" className="text-xs font-medium text-sky-400 hover:text-sky-300">
            Search All Destinations &rarr;
          </Link>
        </div>

        <InteractiveMap destinations={destinations} zoom={2} />
      </div>

      {/* Trips Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Compass className="w-5 h-5 text-sky-400" /> My Travel Plans (CRUD Operations)
          </h2>
          <span className="text-xs text-slate-400 font-medium">
            Showing {trips.length} itineraries
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading trips from JSON database...</div>
        ) : trips.length === 0 ? (
          <div className="glass-panel p-12 text-center rounded-3xl border border-slate-800 space-y-3">
            <Compass className="w-12 h-12 mx-auto text-slate-600" />
            <h3 className="text-lg font-bold text-white">No Trips Found</h3>
            <p className="text-sm text-slate-400">Get started by creating your first travel itinerary.</p>
            <button
              onClick={() => { resetForm(); setIsCreateModalOpen(true); }}
              className="btn-primary px-4 py-2 rounded-xl text-sm"
            >
              + Add First Trip
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trips.map((trip) => {
              const tripExpenses = expenses.filter(e => e.tripId === trip.id);
              const tripSpent = tripExpenses.reduce((acc, curr) => acc + curr.amount, 0);
              const progress = trip.budget > 0 ? Math.min(Math.round((tripSpent / trip.budget) * 100), 100) : 0;

              return (
                <div
                  key={trip.id}
                  className="glass-card p-6 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-4 relative group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        trip.status === 'Upcoming' ? 'badge-upcoming' :
                        trip.status === 'Completed' ? 'badge-completed' : 'badge-cancelled'
                      }`}>
                        {trip.status}
                      </span>
                      <div className="flex items-center space-x-1 opacity-80 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => openEditModal(trip)}
                          title="Edit Trip Details (Update)"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-sky-400 hover:bg-slate-800 transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteTrip(trip.id)}
                          title="Delete Trip"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-white group-hover:text-sky-400 transition-colors">
                        {trip.title}
                      </h3>
                      <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-sky-400" />
                        {trip.destination}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-300 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {trip.startDate} - {trip.endDate}
                      </span>
                    </div>

                    {/* Expense Budget Progress */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span className="text-slate-400">Budget Spent</span>
                        <span className="text-slate-200">${tripSpent} / ${trip.budget}</span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            progress > 90 ? 'bg-rose-500' : progress > 70 ? 'bg-amber-500' : 'bg-sky-500'
                          }`}
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                    <Link
                      to={`/trip/${trip.id}`}
                      className="text-xs font-semibold text-sky-400 hover:text-sky-300 flex items-center gap-1"
                    >
                      View Itinerary & Expenses <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* CREATE TRIP MODAL */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Travel Plan"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Trip Title
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              placeholder="e.g. Summer Vacation Paris"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Destination
              </label>
              <select
                value={formData.destination}
                onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              >
                {destinations.map(d => (
                  <option key={d.id} value={d.name} className="bg-slate-900 text-white">
                    {d.name}, {d.country}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Budget Target ($)
              </label>
              <input
                type="number"
                required
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                placeholder="2500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Start Date
              </label>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                End Date
              </label>
              <input
                type="date"
                required
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Trip Notes / Reminders
            </label>
            <textarea
              rows="3"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              placeholder="Places to visit, special activities, reminders..."
            ></textarea>
          </div>

          <div className="flex justify-end space-x-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="btn-secondary px-4 py-2 rounded-xl text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary px-5 py-2 rounded-xl text-sm font-semibold"
            >
              Save Trip to JSON DB
            </button>
          </div>
        </form>
      </Modal>

      {/* EDIT TRIP MODAL */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Update Trip Details"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Trip Title
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              >
                <option value="Upcoming" className="bg-slate-900">Upcoming</option>
                <option value="Ongoing" className="bg-slate-900">Ongoing</option>
                <option value="Completed" className="bg-slate-900">Completed</option>
                <option value="Cancelled" className="bg-slate-900">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Budget Target ($)
              </label>
              <input
                type="number"
                required
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Start Date
              </label>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                End Date
              </label>
              <input
                type="date"
                required
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Trip Notes
            </label>
            <textarea
              rows="3"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            ></textarea>
          </div>

          <div className="flex justify-end space-x-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="btn-secondary px-4 py-2 rounded-xl text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary px-5 py-2 rounded-xl text-sm font-semibold"
            >
              Update Changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
