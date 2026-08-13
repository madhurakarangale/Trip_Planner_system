import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Modal } from '../components/Modal';
import { 
  Compass, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Plus, 
  Trash2, 
  ArrowLeft, 
  CheckCircle2, 
  Ticket, 
  PieChart as ChartIcon,
  Tag
} from 'lucide-react';

export const TripDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Expense modal state
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [expenseForm, setExpenseForm] = useState({
    title: '',
    category: 'Transport',
    amount: 100,
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  useEffect(() => {
    fetchTripDetails();
  }, [id]);

  const fetchTripDetails = async () => {
    setLoading(true);
    try {
      const allTrips = await api.getTrips();
      const currentTrip = allTrips.find(t => t.id === id);
      if (!currentTrip) {
        navigate('/dashboard');
        return;
      }
      setTrip(currentTrip);

      const [expData, bkData] = await Promise.all([
        api.getExpenses(id),
        api.getBookings(id)
      ]);

      setExpenses(expData);
      setBookings(bkData);
    } catch (err) {
      console.error('Error loading trip details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    try {
      await api.createExpense({ ...expenseForm, tripId: id });
      setIsExpenseModalOpen(false);
      setExpenseForm({
        title: '',
        category: 'Transport',
        amount: 100,
        date: new Date().toISOString().split('T')[0],
        notes: ''
      });
      fetchTripDetails();
    } catch (err) {
      alert(err.message || 'Failed to add expense');
    }
  };

  const handleDeleteExpense = async (expId) => {
    if (!window.confirm('Delete this expense entry?')) return;
    try {
      await api.deleteExpense(expId);
      fetchTripDetails();
    } catch (err) {
      alert(err.message || 'Failed to delete expense');
    }
  };

  if (loading || !trip) {
    return <div className="p-12 text-center text-slate-400">Loading trip details...</div>;
  }

  const totalSpent = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const remainingBudget = trip.budget - totalSpent;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top back navigation */}
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      {/* Header Banner */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="px-3 py-1 rounded-full text-xs font-semibold badge-upcoming">
              {trip.status}
            </span>
            <h1 className="text-3xl font-extrabold text-white mt-2 flex items-center gap-3">
              {trip.title}
            </h1>
            <p className="text-slate-400 text-sm flex items-center gap-1.5 mt-1">
              <MapPin className="w-4 h-4 text-sky-400" />
              {trip.destination} • <Calendar className="w-4 h-4 text-slate-400 inline" /> {trip.startDate} to {trip.endDate}
            </p>
          </div>

          <button
            onClick={() => setIsExpenseModalOpen(true)}
            className="btn-primary px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Log New Expense
          </button>
        </div>

        {trip.notes && (
          <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800/80 text-xs text-slate-300">
            <strong className="text-sky-400">Itinerary Notes: </strong>
            {trip.notes}
          </div>
        )}
      </div>

      {/* Budget Summary Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="glass-card p-5 rounded-2xl border border-slate-800">
          <span className="text-xs text-slate-400 uppercase font-semibold">Total Trip Budget</span>
          <p className="text-2xl font-bold text-white mt-1">${trip.budget.toLocaleString()}</p>
        </div>
        <div className="glass-card p-5 rounded-2xl border border-slate-800">
          <span className="text-xs text-slate-400 uppercase font-semibold">Total Spent</span>
          <p className="text-2xl font-bold text-sky-400 mt-1">${totalSpent.toLocaleString()}</p>
        </div>
        <div className="glass-card p-5 rounded-2xl border border-slate-800">
          <span className="text-xs text-slate-400 uppercase font-semibold">Remaining Balance</span>
          <p className={`text-2xl font-bold mt-1 ${remainingBudget < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
            ${remainingBudget.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Grid: Expenses & Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Expenses List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <ChartIcon className="w-5 h-5 text-emerald-400" /> Logged Expenses (FR-13)
            </h2>
            <span className="text-xs text-slate-400 font-medium">{expenses.length} entries</span>
          </div>

          {expenses.length === 0 ? (
            <div className="glass-panel p-8 text-center rounded-2xl border border-slate-800 text-slate-400 text-sm">
              No expenses recorded yet.
            </div>
          ) : (
            <div className="space-y-3">
              {expenses.map((exp) => (
                <div
                  key={exp.id}
                  className="glass-card p-4 rounded-xl border border-slate-800 flex items-center justify-between"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center text-slate-300">
                      <Tag className="w-4 h-4 text-sky-400" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">{exp.title}</h4>
                      <p className="text-xs text-slate-400">
                        {exp.category} • {exp.date}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className="text-base font-bold text-white">${exp.amount}</span>
                    <button
                      onClick={() => handleDeleteExpense(exp.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Service Bookings List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Ticket className="w-5 h-5 text-violet-400" /> Confirmed Service Bookings (FR-11)
            </h2>
            <Link to="/bookings" className="text-xs text-sky-400 hover:underline">+ Book New Service</Link>
          </div>

          {bookings.length === 0 ? (
            <div className="glass-panel p-8 text-center rounded-2xl border border-slate-800 text-slate-400 text-sm">
              No service bookings for this trip yet.
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map((bk) => (
                <div
                  key={bk.id}
                  className="glass-card p-4 rounded-xl border border-slate-800 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded-full border border-violet-500/20">
                      {bk.serviceType}
                    </span>
                    <span className="text-xs text-emerald-400 font-mono flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {bk.confirmationCode}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white">{bk.serviceName}</h4>
                  <p className="text-xs text-slate-400">{bk.details}</p>
                  <div className="flex items-center justify-between text-xs text-slate-300 pt-2 border-t border-slate-800">
                    <span>Date: {bk.bookingDate}</span>
                    <span className="font-bold text-white">${bk.amount}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* LOG EXPENSE MODAL */}
      <Modal
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        title="Record Trip Expense"
      >
        <form onSubmit={handleAddExpense} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Expense Description
            </label>
            <input
              type="text"
              required
              value={expenseForm.title}
              onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              placeholder="e.g. Louvre Guided Tour Pass"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={expenseForm.category}
                onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              >
                <option value="Transport" className="bg-slate-900">Transport</option>
                <option value="Stay" className="bg-slate-900">Stay / Hotel</option>
                <option value="Food" className="bg-slate-900">Food & Dining</option>
                <option value="Activities" className="bg-slate-900">Activities & Tours</option>
                <option value="Misc" className="bg-slate-900">Misc & Shopping</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Amount ($)
              </label>
              <input
                type="number"
                required
                value={expenseForm.amount}
                onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Expense Date
            </label>
            <input
              type="date"
              required
              value={expenseForm.date}
              onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsExpenseModalOpen(false)}
              className="btn-secondary px-4 py-2 rounded-xl text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary px-5 py-2 rounded-xl text-sm font-semibold"
            >
              Log Expense
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
