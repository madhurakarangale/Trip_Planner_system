import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Modal } from '../components/Modal';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend 
} from 'recharts';
import { 
  Wallet, 
  Plus, 
  Trash2, 
  Edit3, 
  Filter, 
  DollarSign, 
  TrendingUp, 
  Tag, 
  Calendar 
} from 'lucide-react';

const COLORS = ['#0284c7', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#64748b'];

export const ExpenseTracker = () => {
  const [expenses, setExpenses] = useState([]);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedTripFilter, setSelectedTripFilter] = useState('All');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('All');

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);

  const [formData, setFormData] = useState({
    tripId: '',
    title: '',
    category: 'Transport',
    amount: 150,
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [expData, tripData] = await Promise.all([
        api.getExpenses(),
        api.getTrips()
      ]);
      setExpenses(expData);
      setTrips(tripData);
      if (tripData.length > 0 && !formData.tripId) {
        setFormData(prev => ({ ...prev, tripId: tripData[0].id }));
      }
    } catch (err) {
      console.error('Failed to load expense data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createExpense(formData);
      setIsCreateModalOpen(false);
      resetForm();
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to record expense');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!selectedExpense) return;
    try {
      await api.updateExpense(selectedExpense.id, formData);
      setIsEditModalOpen(false);
      setSelectedExpense(null);
      resetForm();
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to update expense');
    }
  };

  const handleDeleteExpense = async (id) => {
    if (!window.confirm('Are you sure you want to delete this expense record?')) return;
    try {
      await api.deleteExpense(id);
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to delete expense');
    }
  };

  const openEditModal = (exp) => {
    setSelectedExpense(exp);
    setFormData({
      tripId: exp.tripId,
      title: exp.title,
      category: exp.category,
      amount: exp.amount,
      date: exp.date,
      notes: exp.notes || ''
    });
    setIsEditModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      tripId: trips.length > 0 ? trips[0].id : '',
      title: '',
      category: 'Transport',
      amount: 150,
      date: new Date().toISOString().split('T')[0],
      notes: ''
    });
  };

  // Filtered Expenses
  const filteredExpenses = expenses.filter(exp => {
    const matchesTrip = selectedTripFilter === 'All' || exp.tripId === selectedTripFilter;
    const matchesCategory = selectedCategoryFilter === 'All' || exp.category === selectedCategoryFilter;
    return matchesTrip && matchesCategory;
  });

  const totalSpent = filteredExpenses.reduce((acc, curr) => acc + curr.amount, 0);

  // Group data by category for Pie Chart
  const categoryDataMap = filteredExpenses.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
    return acc;
  }, {});

  const pieChartData = Object.keys(categoryDataMap).map(cat => ({
    name: cat,
    value: categoryDataMap[cat]
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase tracking-wider">
            FR-13 & FR-14 Expense Tracking
          </span>
          <h1 className="text-3xl font-extrabold text-white mt-2 flex items-center gap-3">
            <Wallet className="w-8 h-8 text-emerald-400" /> Expense Tracker & Budget Analytics
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Monitor travel expenses, generate category breakdowns, and stay within trip budgets.
          </p>
        </div>

        <button
          onClick={() => { resetForm(); setIsCreateModalOpen(true); }}
          className="btn-primary px-5 py-3 rounded-xl flex items-center gap-2 shadow-lg shadow-sky-600/30 whitespace-nowrap"
        >
          <Plus className="w-5 h-5" />
          Add New Expense
        </button>
      </div>

      {/* Analytics & Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Total Summary Card */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800 flex flex-col justify-between space-y-4">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Filtered Spend Total</span>
            <p className="text-4xl font-extrabold text-emerald-400 mt-2">${totalSpent.toLocaleString()}</p>
            <p className="text-xs text-slate-400 mt-1">Across {filteredExpenses.length} expense transactions</p>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-800">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Total Trips Registered</span>
              <span className="text-white font-bold">{trips.length}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Avg Expense / Transaction</span>
              <span className="text-white font-bold">
                ${filteredExpenses.length > 0 ? Math.round(totalSpent / filteredExpenses.length) : 0}
              </span>
            </div>
          </div>
        </div>

        {/* Pie Chart: Expense Breakdown */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800 lg:col-span-2 space-y-2">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-sky-400" /> Category Breakdown
          </h3>

          {pieChartData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-slate-500 text-sm">
              No expense data available for charts
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `$${value}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Expense Filters & Table */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Filter className="w-5 h-5 text-sky-400" /> Expense Records (CRUD)
          </h2>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            {/* Filter by Trip */}
            <select
              value={selectedTripFilter}
              onChange={(e) => setSelectedTripFilter(e.target.value)}
              className="glass-input px-3.5 py-2 rounded-xl text-xs"
            >
              <option value="All" className="bg-slate-900">All Trips</option>
              {trips.map(t => (
                <option key={t.id} value={t.id} className="bg-slate-900">{t.title}</option>
              ))}
            </select>

            {/* Filter by Category */}
            <select
              value={selectedCategoryFilter}
              onChange={(e) => setSelectedCategoryFilter(e.target.value)}
              className="glass-input px-3.5 py-2 rounded-xl text-xs"
            >
              <option value="All" className="bg-slate-900">All Categories</option>
              <option value="Transport" className="bg-slate-900">Transport</option>
              <option value="Stay" className="bg-slate-900">Stay</option>
              <option value="Food" className="bg-slate-900">Food</option>
              <option value="Activities" className="bg-slate-900">Activities</option>
              <option value="Misc" className="bg-slate-900">Misc</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-400">Loading expenses...</div>
        ) : filteredExpenses.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            No expenses found matching the selected filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="text-xs uppercase bg-slate-900/80 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 rounded-l-xl">Expense Title</th>
                  <th className="px-4 py-3">Trip</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3 text-right rounded-r-xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredExpenses.map((exp) => {
                  const associatedTrip = trips.find(t => t.id === exp.tripId);
                  return (
                    <tr key={exp.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3.5 font-bold text-white flex items-center gap-2">
                        <Tag className="w-4 h-4 text-sky-400" />
                        {exp.title}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-400">
                        {associatedTrip ? associatedTrip.title : 'General'}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/20">
                          {exp.category}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-400">{exp.date}</td>
                      <td className="px-4 py-3.5 font-bold text-emerald-400">${exp.amount}</td>
                      <td className="px-4 py-3.5 text-right space-x-2">
                        <button
                          onClick={() => openEditModal(exp)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-sky-400 hover:bg-slate-800"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteExpense(exp.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE EXPENSE MODAL */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Log New Expense"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Select Associated Trip
            </label>
            <select
              value={formData.tripId}
              onChange={(e) => setFormData({ ...formData, tripId: e.target.value })}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              required
            >
              {trips.map(t => (
                <option key={t.id} value={t.id} className="bg-slate-900">{t.title} ({t.destination})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Expense Title
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              placeholder="e.g. Train Ticket to Kyoto"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              >
                <option value="Transport" className="bg-slate-900">Transport</option>
                <option value="Stay" className="bg-slate-900">Stay / Hotel</option>
                <option value="Food" className="bg-slate-900">Food & Dining</option>
                <option value="Activities" className="bg-slate-900">Activities & Tours</option>
                <option value="Misc" className="bg-slate-900">Misc</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Amount ($)
              </label>
              <input
                type="number"
                required
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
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
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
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
              Save Expense to JSON DB
            </button>
          </div>
        </form>
      </Modal>

      {/* EDIT EXPENSE MODAL */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Update Expense Entry"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Expense Title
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
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              >
                <option value="Transport" className="bg-slate-900">Transport</option>
                <option value="Stay" className="bg-slate-900">Stay / Hotel</option>
                <option value="Food" className="bg-slate-900">Food & Dining</option>
                <option value="Activities" className="bg-slate-900">Activities</option>
                <option value="Misc" className="bg-slate-900">Misc</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Amount ($)
              </label>
              <input
                type="number"
                required
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Date
            </label>
            <input
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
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
              Update Record
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
