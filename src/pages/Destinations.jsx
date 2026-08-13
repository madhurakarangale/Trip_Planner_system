import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Modal } from '../components/Modal';
import { InteractiveMap } from '../components/InteractiveMap';
import { 
  Search, 
  MapPin, 
  Star, 
  Sparkles, 
  Compass, 
  Filter, 
  Plus, 
  Heart, 
  Check, 
  Layers 
} from 'lucide-react';

export const Destinations = () => {
  const navigate = useNavigate();
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedVibe, setSelectedVibe] = useState('All');

  // Trip Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [tripForm, setTripForm] = useState({
    title: '',
    startDate: '',
    endDate: '',
    budget: 2500,
    notes: ''
  });

  useEffect(() => {
    fetchDestinations();
  }, [searchQuery, selectedCategory, selectedVibe]);

  const fetchDestinations = async () => {
    setLoading(true);
    try {
      const params = {};
      if (searchQuery) params.query = searchQuery;
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (selectedVibe !== 'All') params.vibe = selectedVibe;

      const data = await api.getDestinations(params);
      setDestinations(data);
    } catch (err) {
      console.error('Failed to load destinations:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenPlanModal = (dest) => {
    setSelectedDestination(dest);
    setTripForm({
      title: `Trip to ${dest.name}`,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      budget: dest.estimatedCostPerDay * 7,
      notes: `Explore ${dest.topAttractions.join(', ')}`
    });
    setIsModalOpen(true);
  };

  const handleCreateTripFromDest = async (e) => {
    e.preventDefault();
    if (!selectedDestination) return;
    try {
      await api.createTrip({
        ...tripForm,
        destination: selectedDestination.name,
        status: 'Upcoming'
      });
      setIsModalOpen(false);
      navigate('/dashboard');
    } catch (err) {
      alert(err.message || 'Failed to create trip');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 bg-gradient-to-r from-slate-900 via-sky-950/40 to-slate-900 space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-400 text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" /> FR-1 to FR-6 Destinations & Dynamic AI Recommendations
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          Explore Tourist Destinations & Recommendations
        </h1>
        <p className="text-slate-400 text-sm max-w-2xl">
          Search tourist spots around the globe, inspect top attractions, and filter personalized recommendations matching your budget and travel vibe.
        </p>

        {/* Search Bar & Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="relative sm:col-span-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="glass-input w-full pl-10 pr-4 py-2.5 rounded-xl text-sm"
              placeholder="Search Tokyo, Eiffel Tower, Bali..."
            />
          </div>

          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              <option value="All" className="bg-slate-900">All Categories</option>
              <option value="Culture" className="bg-slate-900">Culture & Romantic</option>
              <option value="Urban" className="bg-slate-900">Urban & Culinary</option>
              <option value="Tropical" className="bg-slate-900">Tropical & Wellness</option>
              <option value="Adventure" className="bg-slate-900">Adventure & Nature</option>
              <option value="Historical" className="bg-slate-900">Historical & Gastronomy</option>
            </select>
          </div>

          <div>
            <select
              value={selectedVibe}
              onChange={(e) => setSelectedVibe(e.target.value)}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              <option value="All" className="bg-slate-900">All Vibe Styles</option>
              <option value="Romantic" className="bg-slate-900">Romantic</option>
              <option value="Modern & Cultural" className="bg-slate-900">Modern & Cultural</option>
              <option value="Relaxation" className="bg-slate-900">Relaxation</option>
              <option value="Adventure" className="bg-slate-900">Adventure</option>
              <option value="Historical" className="bg-slate-900">Historical</option>
            </select>
          </div>
        </div>
      </div>

      {/* Map Overview */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <MapPin className="w-4 h-4 text-sky-400" /> Interactive Map View
        </h3>
        <InteractiveMap destinations={destinations} zoom={2} />
      </div>

      {/* Destination Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Compass className="w-5 h-5 text-sky-400" /> Matching Destinations ({destinations.length})
          </h2>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400">Filtering destinations...</div>
        ) : destinations.length === 0 ? (
          <div className="glass-panel p-12 text-center rounded-3xl border border-slate-800 text-slate-400 text-sm">
            No destinations found matching your filter criteria.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {destinations.map((dest) => (
              <div
                key={dest.id}
                className="glass-card rounded-2xl overflow-hidden border border-slate-800 flex flex-col justify-between group"
              >
                <div>
                  {/* Image Header */}
                  <div className="h-48 relative overflow-hidden">
                    <img
                      src={dest.image}
                      alt={dest.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent"></div>

                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-900/90 text-sky-400 border border-slate-700 backdrop-blur-md">
                        {dest.category}
                      </span>
                    </div>

                    <div className="absolute top-3 right-3">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1 backdrop-blur-md">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {dest.rating}
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3 right-3">
                      <h3 className="text-xl font-bold text-white">{dest.name}, {dest.country}</h3>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 space-y-4">
                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                      {dest.description}
                    </p>

                    {/* Top Attractions List */}
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Top Recommended Attractions:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {dest.topAttractions.map((attr, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-md text-[11px] bg-slate-900/90 text-slate-300 border border-slate-800"
                          >
                            • {attr}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Info & Action */}
                <div className="p-5 pt-0 border-t border-slate-800/60 mt-4 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Est. Cost / Day</span>
                    <span className="text-base font-bold text-emerald-400">${dest.estimatedCostPerDay}</span>
                  </div>

                  <button
                    onClick={() => handleOpenPlanModal(dest)}
                    className="btn-primary px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-sky-600/20"
                  >
                    <Plus className="w-4 h-4" /> Plan Trip Here
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CREATE TRIP PRE-FILLED MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`Plan Trip to ${selectedDestination?.name}`}
      >
        <form onSubmit={handleCreateTripFromDest} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Trip Title
            </label>
            <input
              type="text"
              required
              value={tripForm.title}
              onChange={(e) => setTripForm({ ...tripForm, title: e.target.value })}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Start Date
              </label>
              <input
                type="date"
                required
                value={tripForm.startDate}
                onChange={(e) => setTripForm({ ...tripForm, startDate: e.target.value })}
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
                value={tripForm.endDate}
                onChange={(e) => setTripForm({ ...tripForm, endDate: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Budget Target ($)
            </label>
            <input
              type="number"
              required
              value={tripForm.budget}
              onChange={(e) => setTripForm({ ...tripForm, budget: e.target.value })}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Itinerary Notes
            </label>
            <textarea
              rows="3"
              value={tripForm.notes}
              onChange={(e) => setTripForm({ ...tripForm, notes: e.target.value })}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            ></textarea>
          </div>

          <div className="flex justify-end space-x-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="btn-secondary px-4 py-2 rounded-xl text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary px-5 py-2 rounded-xl text-sm font-semibold"
            >
              Save Trip & Go to Dashboard
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
