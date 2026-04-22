import React from 'react';
import { Calendar, MapPin, User } from 'lucide-react';
import './EventCard.css';

/**
 * Formats a date string to a readable format
 */
const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return new Date(dateString).toLocaleDateString('en-US', options);
};

const EventCard = ({ event, actions }) => {
  return (
    <div className="event-card">
      <div className="event-card-header">
        <h3 className="event-card-title">{event.title}</h3>
      </div>
      <p className="event-card-description">{event.description}</p>
      <div className="event-card-meta">
        <div className="event-meta-item">
          <Calendar size={16} />
          <span>{formatDate(event.date)}</span>
        </div>
        <div className="event-meta-item">
          <MapPin size={16} />
          <span>{event.location}</span>
        </div>
        <div className="event-meta-item">
          <User size={16} />
          <span>{event.createdBy ? (typeof event.createdBy === 'object' ? event.createdBy.name : 'Unknown') : 'Admin'}</span>
        </div>
      </div>
      {actions && <div className="event-card-actions">{actions}</div>}
    </div>
  );
};

export default EventCard;
