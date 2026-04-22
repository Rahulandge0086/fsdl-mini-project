import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import EventCard from '../components/EventCard';
import Button from '../components/Button';
import Loader from '../components/Loader';
import Toast from '../components/Toast';
import Modal from '../components/Modal';
import { Plus, Edit, Trash2, Users, CalendarDays } from 'lucide-react';
import './Dashboard.css';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Modal states
  const [showEventModal, setShowEventModal] = useState(false);
  const [showParticipantsModal, setShowParticipantsModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [participantsEventTitle, setParticipantsEventTitle] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
  });
  const [formLoading, setFormLoading] = useState(false);

  // Fetch events
  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await api.get('/events');
      setEvents(res.data.data);
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to load events' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Open modal for creating a new event
  const openCreateModal = () => {
    setEditingEvent(null);
    setFormData({ title: '', description: '', date: '', location: '' });
    setShowEventModal(true);
  };

  // Open modal for editing an existing event
  const openEditModal = (event) => {
    setEditingEvent(event);
    setFormData({
      title: event.title,
      description: event.description,
      date: event.date ? event.date.slice(0, 16) : '',
      location: event.location,
    });
    setShowEventModal(true);
  };

  // Handle form input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Submit event form (create or update)
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.title || !formData.description || !formData.date || !formData.location) {
      setToast({ type: 'error', message: 'Please fill in all fields' });
      return;
    }

    setFormLoading(true);
    try {
      if (editingEvent) {
        // Update existing event
        await api.put(`/events/${editingEvent._id}`, formData);
        setToast({ type: 'success', message: 'Event updated successfully!' });
      } else {
        // Create new event
        await api.post('/events', formData);
        setToast({ type: 'success', message: 'Event created successfully!' });
      }
      setShowEventModal(false);
      fetchEvents();
    } catch (err) {
      const msg = err.response?.data?.message || 'Operation failed';
      setToast({ type: 'error', message: msg });
    } finally {
      setFormLoading(false);
    }
  };

  // Delete event
  const handleDelete = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      await api.delete(`/events/${eventId}`);
      setToast({ type: 'success', message: 'Event deleted successfully!' });
      fetchEvents();
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to delete event' });
    }
  };

  // View participants for an event
  const viewParticipants = async (event) => {
    try {
      const res = await api.get(`/register/event/${event._id}`);
      setParticipants(res.data.data);
      setParticipantsEventTitle(event.title);
      setShowParticipantsModal(true);
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to load participants' });
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="dashboard-page">
      <div className="container">
        {/* Page Header */}
        <div className="dashboard-header">
          <div>
            <h1 className="heading-2">Admin Dashboard</h1>
            <p className="dashboard-subtitle">Welcome, {user?.name}. Manage your events here.</p>
          </div>
          <Button variant="primary" onClick={openCreateModal}>
            <Plus size={18} />
            <span>Create Event</span>
          </Button>
        </div>

        {/* Events Grid */}
        <div className="events-grid">
          {events.length === 0 && (
            <div className="empty-state">
              <CalendarDays size={48} />
              <h3>No Events Yet</h3>
              <p>Click "Create Event" to add your first event.</p>
            </div>
          )}

          {events.map((event) => (
            <EventCard
              key={event._id}
              event={event}
              actions={
                <>
                  <Button variant="outline" onClick={() => openEditModal(event)}>
                    <Edit size={16} />
                    <span>Edit</span>
                  </Button>
                  <Button variant="secondary" onClick={() => viewParticipants(event)}>
                    <Users size={16} />
                    <span>Participants</span>
                  </Button>
                  <Button variant="danger" onClick={() => handleDelete(event._id)}>
                    <Trash2 size={16} />
                    <span>Delete</span>
                  </Button>
                </>
              }
            />
          ))}
        </div>
      </div>

      {/* Create / Edit Event Modal */}
      <Modal
        isOpen={showEventModal}
        onClose={() => setShowEventModal(false)}
        title={editingEvent ? 'Edit Event' : 'Create New Event'}
      >
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label className="form-label" htmlFor="event-title">Title</label>
            <input
              id="event-title"
              name="title"
              type="text"
              className="form-input"
              placeholder="Event title"
              value={formData.title}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="event-description">Description</label>
            <textarea
              id="event-description"
              name="description"
              className="form-input form-textarea"
              placeholder="Event description"
              rows={4}
              value={formData.description}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="event-date">Date & Time</label>
            <input
              id="event-date"
              name="date"
              type="datetime-local"
              className="form-input"
              value={formData.date}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="event-location">Location</label>
            <input
              id="event-location"
              name="location"
              type="text"
              className="form-input"
              placeholder="Event location"
              value={formData.location}
              onChange={handleChange}
            />
          </div>
          <div className="modal-actions">
            <Button variant="outline" onClick={() => setShowEventModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={formLoading}>
              {formLoading
                ? 'Saving...'
                : editingEvent
                ? 'Update Event'
                : 'Create Event'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Participants Modal */}
      <Modal
        isOpen={showParticipantsModal}
        onClose={() => setShowParticipantsModal(false)}
        title={`Participants - ${participantsEventTitle}`}
      >
        {participants.length === 0 ? (
          <div className="empty-state-small">
            <Users size={32} />
            <p>No participants registered yet.</p>
          </div>
        ) : (
          <div className="participants-list">
            <div className="participants-header">
              <span>Name</span>
              <span>Email</span>
            </div>
            {participants.map((reg) => (
              <div key={reg._id} className="participant-row">
                <span>{reg.user?.name || 'Unknown'}</span>
                <span>{reg.user?.email || 'N/A'}</span>
              </div>
            ))}
            <p className="participants-count">
              Total: {participants.length} participant{participants.length !== 1 ? 's' : ''}
            </p>
          </div>
        )}
      </Modal>

      {/* Toast */}
      {toast && (
        <div className="toast-container">
          <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
