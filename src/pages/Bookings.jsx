import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Modal } from '../components/Modal';
import { 
  Ticket, 
  Plus, 
  Trash2, 
  Edit3, 
  Hotel, 
  Plane, 
  Train, 
  Compass, 
  CheckCircle2, 
  QrCode, 
  MapPin, 
  Calendar, 
  Receipt 
} from 'lucide-react';

export const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [isVoucherModalOpen, setIsVoucherModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const [formData, setFormData] = useState({
    tripId: '',
    serviceType: 'Hotel',
    serviceName: '',
    location: 'Paris, France',
    bookingDate: new Date().toISOString().split('T')[0],
    amount: 250,
    details: 'Standard Deluxe Room with Free WiFi & Breakfast'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [bkData, tripData] = await Promise.all([
        api.getBookings(),
        api.getTrips()
      ]);
      setBookings(bkData);
      setTrips(tripData);
      if (tripData.length > 0 && !formData.tripId) {
        setFormData(prev => ({ ...prev, tripId: tripData[0].id }));
      }
    } catch (err) {
      console.error('Error fetching bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    try {
      const newBooking = await api.createBooking(formData);
      setIsBookModalOpen(false);
      resetForm();
      fetchData();
      // Show confirmation voucher modal immediately
      setSelectedBooking(newBooking);
      setIsVoucherModalOpen(true);
    } catch (err) {
      alert(err.message || 'Failed to book service');
    }
  };

  const handleDeleteBooking = async (id) => {
    if (!window.confirm('Are you sure you want to cancel and delete this service booking?')) return;
    try {
      await api.deleteBooking(id);
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to delete booking');
    }
  };

  const openVoucherModal = (bk) => {
    setSelectedBooking(bk);
    setIsVoucherModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      tripId: trips.length > 0 ? trips[0].id : '',
      serviceType: 'Hotel',
      serviceName: '',
      location: 'Paris, France',
      bookingDate: new Date().toISOString().split('T')[0],
      amount: 250,
      details: 'Standard Deluxe Room with Free WiFi & Breakfast'
    });
  };

  const getServiceIcon = (type) => {
    switch (type) {
      case 'Flight': return <Plane className="w-5 h-5 text-sky-400" />;
      case 'Train': return <Train className="w-5 h-5 text-amber-400" />;
      case 'Activity': return <Compass className="w-5 h-5 text-emerald-400" />;
      default: return <Hotel className="w-5 h-5 text-violet-400" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-violet-500/15 text-violet-400 border border-violet-500/30 uppercase tracking-wider">
            FR-11 & FR-12 Travel Service Booking
          </span>
          <h1 className="text-3xl font-extrabold text-white mt-2 flex items-center gap-3">
            <Ticket className="w-8 h-8 text-violet-400" /> Service Bookings & Digital Confirmations
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Book hotels, flights, transport, and tours with instant confirmation voucher generation.
          </p>
        </div>

        <button
          onClick={() => { resetForm(); setIsBookModalOpen(true); }}
          className="btn-primary px-5 py-3 rounded-xl flex items-center gap-2 shadow-lg shadow-sky-600/30 whitespace-nowrap"
        >
          <Plus className="w-5 h-5" />
          Book Travel Service
        </button>
      </div>

      {/* Bookings Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Receipt className="w-5 h-5 text-violet-400" /> Active Service Confirmations
          </h2>
          <span className="text-xs text-slate-400 font-medium">{bookings.length} reservations</span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-400">Loading bookings...</div>
        ) : bookings.length === 0 ? (
          <div className="glass-panel p-12 text-center rounded-3xl border border-slate-800 text-slate-400">
            <Ticket className="w-12 h-12 mx-auto text-slate-600 mb-3" />
            <h3 className="text-lg font-bold text-white">No Active Bookings</h3>
            <p className="text-sm text-slate-400 mt-1">Reserve hotel rooms, flight tickets, or guided tours now.</p>
            <button
              onClick={() => { resetForm(); setIsBookModalOpen(true); }}
              className="btn-primary px-4 py-2 rounded-xl text-sm mt-4"
            >
              + Book Service
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookings.map((bk) => (
              <div
                key={bk.id}
                className="glass-card p-6 rounded-2xl border border-slate-800 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                        {getServiceIcon(bk.serviceType)}
                      </div>
                      <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                        {bk.serviceType}
                      </span>
                    </div>

                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Confirmed
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-white">{bk.serviceName}</h3>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-sky-400" /> {bk.location}
                    </p>
                  </div>

                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Confirmation Code:</span>
                      <span className="font-mono font-bold text-sky-400">{bk.confirmationCode}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Booking Date:</span>
                      <span className="text-slate-200">{bk.bookingDate}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2">{bk.details}</p>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                  <div className="text-lg font-bold text-white">${bk.amount}</div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => openVoucherModal(bk)}
                      className="px-3 py-1.5 rounded-lg bg-sky-500/15 text-sky-400 border border-sky-500/30 text-xs font-semibold hover:bg-sky-500/25"
                    >
                      View Voucher
                    </button>
                    <button
                      onClick={() => handleDeleteBooking(bk.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CREATE BOOKING MODAL */}
      <Modal
        isOpen={isBookModalOpen}
        onClose={() => setIsBookModalOpen(false)}
        title="Book Travel Service (FR-11)"
      >
        <form onSubmit={handleCreateBooking} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Associated Trip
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Service Type
              </label>
              <select
                value={formData.serviceType}
                onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              >
                <option value="Hotel" className="bg-slate-900">Hotel / Accommodation</option>
                <option value="Flight" className="bg-slate-900">Flight Ticket</option>
                <option value="Train" className="bg-slate-900">Train / Transit</option>
                <option value="Activity" className="bg-slate-900">Activity / Tour</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Price ($)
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
              Service Name / Provider
            </label>
            <input
              type="text"
              required
              value={formData.serviceName}
              onChange={(e) => setFormData({ ...formData, serviceName: e.target.value })}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              placeholder="e.g. Hilton Garden Inn or Emirates EK201"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Location
              </label>
              <input
                type="text"
                required
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Service Date
              </label>
              <input
                type="date"
                required
                value={formData.bookingDate}
                onChange={(e) => setFormData({ ...formData, bookingDate: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Reservation Details & Inclusion
            </label>
            <textarea
              rows="3"
              value={formData.details}
              onChange={(e) => setFormData({ ...formData, details: e.target.value })}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              placeholder="Seat number, room features, cancellation policies..."
            ></textarea>
          </div>

          <div className="flex justify-end space-x-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsBookModalOpen(false)}
              className="btn-secondary px-4 py-2 rounded-xl text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary px-5 py-2 rounded-xl text-sm font-semibold"
            >
              Confirm Booking & Generate Ticket (FR-12)
            </button>
          </div>
        </form>
      </Modal>

      {/* VOUCHER TICKET MODAL (FR-12) */}
      <Modal
        isOpen={isVoucherModalOpen}
        onClose={() => setIsVoucherModalOpen(false)}
        title="Official Booking Voucher (FR-12)"
      >
        {selectedBooking && (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border-2 border-dashed border-sky-500/40 p-6 rounded-2xl space-y-4 relative overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-700/80 pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-sky-400">
                    SmartTravel Official Receipt
                  </span>
                  <h3 className="text-xl font-extrabold text-white">{selectedBooking.serviceName}</h3>
                </div>
                <QrCode className="w-12 h-12 text-slate-300" />
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block">Service Type</span>
                  <span className="font-bold text-white">{selectedBooking.serviceType}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Confirmation Code</span>
                  <span className="font-mono font-extrabold text-emerald-400 text-sm">
                    {selectedBooking.confirmationCode}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Location</span>
                  <span className="font-semibold text-slate-200">{selectedBooking.location}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Scheduled Date</span>
                  <span className="font-semibold text-slate-200">{selectedBooking.bookingDate}</span>
                </div>
              </div>

              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-xs text-slate-300">
                <strong className="text-slate-400 block mb-1">Details & Policy:</strong>
                {selectedBooking.details}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-700/80">
                <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Paid & Verified
                </span>
                <span className="text-lg font-extrabold text-white">${selectedBooking.amount}</span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setIsVoucherModalOpen(false)}
                className="btn-primary px-5 py-2.5 rounded-xl text-sm"
              >
                Close Voucher
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
