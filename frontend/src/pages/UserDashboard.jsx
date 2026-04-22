import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import EventCard from '../components/EventCard';
import Button from '../components/Button';
import Loader from '../components/Loader';
import Toast from '../components/Toast';
import { CalendarDays, BookOpen } from 'lucide-react';
import './Dashboard.css';

const UserDashboard = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'my'

  // Fetch all events and user's registrations
  const fetchData = async () => {
    setLoading(true);
    try {
      const [eventsRes, regsRes] = await Promise.all([
        api.get('/events'),
        api.get('/register/my-events'),
      ]);
      setEvents(eventsRes.data.data);
      setMyRegistrations(regsRes.data.data);
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to load events' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Check if user is registered for a specific event
  const isRegistered = (eventId) => {
    return myRegistrations.some(
      (reg) => reg.event && (reg.event._id === eventId || reg.event === eventId)
    );
  };

  // Register for an event
  const handleRegister = async (eventId) => {
    try {
      await api.post(`/register/${eventId}`);
      setToast({ type: 'success', message: 'Successfully registered for event!' });
      fetchData(); // Refresh data
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to register';
      setToast({ type: 'error', message: msg });
    }
  };

  // Unregister from an event
  const handleUnregister = async (eventId) => {
    try {
      await api.delete(`/register/${eventId}`);
      setToast({ type: 'success', message: 'Successfully unregistered from event' });
      fetchData(); // Refresh data
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to unregister';
      setToast({ type: 'error', message: msg });
    }
  };

  // Get events for the "My Events" tab
  const myEvents = myRegistrations
    .filter((reg) => reg.event)
    .map((reg) => reg.event);

  if (loading) return <Loader />;

  return (
    <div className="dashboard-page">
      <div className="container">
        {/* Page Header */}
        <div className="dashboard-header">
          <div>
            <h1 className="heading-2">Welcome, {user?.name}</h1>
            <p className="dashboard-subtitle">Browse and register for upcoming events</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="dashboard-tabs">
          <button
            className={`tab-btn ${activeTab === 'all' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            <CalendarDays size={18} />
            <span>All Events ({events.length})</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'my' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('my')}
          >
            <BookOpen size={18} />
            <span>My Events ({myEvents.length})</span>
          </button>
        </div>

        {/* Events Grid */}
        <div className="events-grid">
          {activeTab === 'all' && events.length === 0 && (
            <div className="empty-state">
              <CalendarDays size={48} />
              <h3>No Events Available</h3>
              <p>Check back later for upcoming events.</p>
            </div>
          )}

          {activeTab === 'all' &&
            events.map((event) => (
              <EventCard
                key={event._id}
                event={event}
                actions={
                  isRegistered(event._id) ? (
                    <Button variant="danger" onClick={() => handleUnregister(event._id)}>
                      Unregister
                    </Button>
                  ) : (
                    <Button variant="primary" onClick={() => handleRegister(event._id)}>
                      Register
                    </Button>
                  )
                }
              />
            ))}

          {activeTab === 'my' && myEvents.length === 0 && (
            <div className="empty-state">
              <BookOpen size={48} />
              <h3>No Registered Events</h3>
              <p>You haven't registered for any events yet.</p>
            </div>
          )}

          {activeTab === 'my' &&
            myEvents.map((event) => (
              <EventCard
                key={event._id}
                event={event}
                actions={
                  <Button variant="danger" onClick={() => handleUnregister(event._id)}>
                    Unregister
                  </Button>
                }
              />
            ))}
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="toast-container">
          <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
