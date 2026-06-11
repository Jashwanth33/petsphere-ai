import React, { useState, useEffect } from 'react';
import { FaCalendarAlt, FaClock, FaVideo, FaComment, FaMapMarkerAlt, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import './VetBookingCalendar.css';

export default function VetBookingCalendar({ vet, onClose, onBooked }) {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [consultationType, setConsultationType] = useState('video');
  const [myPets, setMyPets] = useState([]);
  const [selectedPet, setSelectedPet] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    if (user) {
      api.get('/pets', { params: { ownerId: user.id } })
        .then(r => setMyPets(r.data.pets || []))
        .catch(() => {});
    }
  }, [user]);

  const generateTimeSlots = () => {
    const slots = [];
    for (let h = 9; h <= 17; h++) {
      for (let m = 0; m < 60; m += 30) {
        const time = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
        slots.push(time);
      }
    }
    return slots;
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i));
    return days;
  };

  const isToday = (date) => {
    if (!date) return false;
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isPast = (date) => {
    if (!date) return true;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  const handleBook = async () => {
    if (!selectedDate || !selectedSlot || !selectedPet) {
      return toast.error('Please select date, time, and pet');
    }
    setLoading(true);
    try {
      const scheduledAt = `${selectedDate.toISOString().split('T')[0]}T${selectedSlot}:00`;
      await api.post('/vet/consultations', {
        vetId: vet.user_id,
        petId: selectedPet,
        consultationType,
        scheduledAt,
        durationMinutes: 30,
        symptoms
      });
      toast.success('Consultation booked successfully!');
      onBooked?.();
      onClose?.();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to book consultation');
    }
    setLoading(false);
  };

  const days = getDaysInMonth(currentMonth);
  const timeSlots = generateTimeSlots();
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  return (
    <div className="vet-booking-modal">
      <div className="booking-header">
        <h2>Book Consultation</h2>
        <button className="close-btn" onClick={onClose}>×</button>
      </div>

      <div className="vet-info-bar">
        <div className="avatar">{vet.first_name?.[0]}</div>
        <div>
          <strong>Dr. {vet.first_name} {vet.last_name}</strong>
          <p>{vet.specialization} • {vet.clinic_name}</p>
        </div>
        <div className="vet-price">${vet.consultation_fee || 50}/session</div>
      </div>

      <div className="booking-body">
        <div className="booking-section">
          <h4><FaVideo /> Consultation Type</h4>
          <div className="type-selector">
            {[
              { key: 'video', icon: <FaVideo />, label: 'Video Call', desc: 'Face-to-face via webcam' },
              { key: 'chat', icon: <FaComment />, label: 'Chat', desc: 'Text-based consultation' },
              { key: 'in_person', icon: <FaMapMarkerAlt />, label: 'In Person', desc: 'Visit the clinic' },
            ].map(t => (
              <button key={t.key} className={`type-card ${consultationType === t.key ? 'active' : ''}`} onClick={() => setConsultationType(t.key)}>
                <span className="type-icon">{t.icon}</span>
                <strong>{t.label}</strong>
                <span className="type-desc">{t.desc}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="booking-section">
          <h4><FaCalendarAlt /> Select Date</h4>
          <div className="calendar-widget">
            <div className="calendar-nav">
              <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}><FaChevronLeft /></button>
              <span>{monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}</span>
              <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}><FaChevronRight /></button>
            </div>
            <div className="calendar-grid">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                <div key={d} className="calendar-day-header">{d}</div>
              ))}
              {days.map((day, i) => (
                <button
                  key={i}
                  className={`calendar-day ${!day ? 'empty' : ''} ${isPast(day) ? 'past' : ''} ${isToday(day) ? 'today' : ''} ${day && selectedDate?.toDateString() === day.toDateString() ? 'selected' : ''}`}
                  onClick={() => day && !isPast(day) && setSelectedDate(day)}
                  disabled={!day || isPast(day)}
                >
                  {day?.getDate()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {selectedDate && (
          <div className="booking-section">
            <h4><FaClock /> Select Time</h4>
            <div className="time-slots">
              {timeSlots.map(slot => (
                <button
                  key={slot}
                  className={`time-slot ${selectedSlot === slot ? 'selected' : ''}`}
                  onClick={() => setSelectedSlot(slot)}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="booking-section">
          <h4>Select Pet</h4>
          <select className="pet-select" value={selectedPet} onChange={e => setSelectedPet(e.target.value)}>
            <option value="">Choose a pet...</option>
            {myPets.map(p => <option key={p.id} value={p.id}>{p.name} ({p.species})</option>)}
          </select>
        </div>

        <div className="booking-section">
          <h4>Describe Symptoms</h4>
          <textarea
            className="symptoms-input"
            value={symptoms}
            onChange={e => setSymptoms(e.target.value)}
            placeholder="Describe your pet's symptoms, when they started, and any other relevant information..."
            rows={3}
          />
        </div>
      </div>

      <div className="booking-footer">
        <div className="booking-summary">
          {selectedDate && selectedSlot && (
            <p>
              <strong>{selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</strong> at <strong>{selectedSlot}</strong>
            </p>
          )}
        </div>
        <button
          className="btn btn-primary btn-lg"
          onClick={handleBook}
          disabled={loading || !selectedDate || !selectedSlot || !selectedPet}
        >
          {loading ? 'Booking...' : `Book for $${vet.consultation_fee || 50}`}
        </button>
      </div>
    </div>
  );
}
