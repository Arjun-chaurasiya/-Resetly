import React, { useState, useEffect } from "react";
import { User } from "firebase/auth";
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, doc, deleteDoc } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { 
  Calendar, 
  MapPin, 
  Clock, 
  Users, 
  Plus, 
  X, 
  Loader2, 
  Trash2,
  ExternalLink,
  Globe
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { format } from "date-fns";
import { EventSkeleton } from "../components/Skeleton";

interface Event {
  id: string;
  title: string;
  description: string;
  date: any;
  location: string;
  type: "online" | "in-person";
  organizerId: string;
  organizerName: string;
  attendees: string[];
  createdAt: any;
}

interface Props {
  user: User;
  isAdmin: boolean;
}

export default function Events({ user, isAdmin }: Props) {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    location: "",
    type: "online" as "online" | "in-person"
  });
  const [creating, setCreating] = useState(false);
  const [locationSearch, setLocationSearch] = useState("");
  const [locationSuggestions, setLocationSuggestions] = useState<string[]>([]);

  const commonLocations = [
    "New York, NY",
    "London, UK",
    "San Francisco, CA",
    "Berlin, Germany",
    "Tokyo, Japan",
    "Paris, France",
    "Remote / Online",
    "Community Center",
    "Local Library",
    "Central Park"
  ];

  useEffect(() => {
    if (locationSearch.length > 1) {
      const filtered = commonLocations.filter(loc => 
        loc.toLowerCase().includes(locationSearch.toLowerCase())
      );
      setLocationSuggestions(filtered);
    } else {
      setLocationSuggestions([]);
    }
  }, [locationSearch]);

  useEffect(() => {
    const q = query(collection(db, "events"), orderBy("date", "asc"));
    const unsub = onSnapshot(q, (snapshot) => {
      setEvents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Event)));
      setLoading(false);
    }, (err) => handleFirestoreError(err, OperationType.LIST, "events"));

    return () => unsub();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const eventDate = new Date(`${newEvent.date}T${newEvent.time}`);
      await addDoc(collection(db, "events"), {
        ...newEvent,
        date: eventDate,
        organizerId: user.uid,
        organizerName: user.displayName || "Resetly Member",
        attendees: [user.uid],
        createdAt: serverTimestamp()
      });
      setIsModalOpen(false);
      setNewEvent({
        title: "",
        description: "",
        date: "",
        time: "",
        location: "",
        type: "online"
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "events");
    } finally {
      setCreating(false);
    }
  };

  const deleteEvent = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;
    try {
      await deleteDoc(doc(db, "events", id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `events/${id}`);
    }
  };

  if (loading) {
    return <EventSkeleton />;
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-brand-dark">Community Events</h1>
          <p className="text-gray-500 mt-2">Connect, share, and grow together in safe spaces.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center justify-center space-x-2 px-6 py-3"
        >
          <Plus className="w-5 h-5" />
          <span>Host an Event</span>
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-10 h-10 text-brand-primary animate-spin" />
        </div>
      ) : events.length === 0 ? (
        <div className="card-resetly p-12 text-center space-y-6">
          <div className="w-20 h-20 bg-brand-bg rounded-full flex items-center justify-center mx-auto">
            <Calendar className="w-10 h-10 text-brand-primary" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-brand-dark">No upcoming events</h3>
            <p className="text-gray-500 max-w-xs mx-auto">
              Be the first to organize a support group or a social gathering.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {events.map((event) => (
            <motion.div 
              layout
              key={event.id}
              className="card-resetly overflow-hidden flex flex-col"
            >
              <div className="h-32 gradient-brand p-6 relative">
                <div className="absolute top-4 right-4 flex space-x-2">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                    event.type === 'online' ? 'bg-blue-500 text-white' : 'bg-green-500 text-white'
                  }`}>
                    {event.type}
                  </span>
                  {(event.organizerId === user.uid || isAdmin) && (
                    <button 
                      onClick={() => deleteEvent(event.id)}
                      className="p-1.5 bg-white/20 hover:bg-red-500 text-white rounded-lg transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <h3 className="text-xl font-bold text-white mt-8 line-clamp-1">{event.title}</h3>
              </div>
              <div className="p-6 flex-grow space-y-4">
                <p className="text-gray-600 text-sm line-clamp-2">{event.description}</p>
                
                <div className="space-y-2">
                  <div className="flex items-center text-sm text-gray-500">
                    <Calendar className="w-4 h-4 mr-3 text-brand-primary" />
                    <span>{event.date?.toDate ? format(event.date.toDate(), "PPP") : "TBD"}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <Clock className="w-4 h-4 mr-3 text-brand-primary" />
                    <span>{event.date?.toDate ? format(event.date.toDate(), "p") : "TBD"}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    {event.type === 'online' ? (
                      <Globe className="w-4 h-4 mr-3 text-brand-primary" />
                    ) : (
                      <MapPin className="w-4 h-4 mr-3 text-brand-primary" />
                    )}
                    <span className="truncate">{event.location}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-brand-border flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="flex -space-x-2">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-brand-bg flex items-center justify-center text-[8px] font-bold text-brand-primary">
                          {i}
                        </div>
                      ))}
                    </div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      {event.attendees?.length || 0} attending
                    </span>
                  </div>
                  <button className="text-brand-primary text-xs font-bold flex items-center hover:underline">
                    <span>Details</span>
                    <ExternalLink className="w-3 h-3 ml-1" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create Event Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-brand-dark/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-brand-border flex items-center justify-between">
                <h2 className="text-xl font-bold text-brand-dark">Host an Event</h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-brand-bg rounded-full transition-colors">
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label htmlFor="event-title" className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Event Title</label>
                  <input 
                    id="event-title"
                    required
                    type="text"
                    className="w-full px-4 py-2 bg-brand-bg border border-brand-border rounded-xl outline-none focus:border-brand-primary transition-colors"
                    placeholder="E.g., Weekly Support Circle"
                    value={newEvent.title}
                    onChange={e => setNewEvent({...newEvent, title: e.target.value})}
                  />
                </div>
                <div>
                  <label htmlFor="event-desc" className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Description</label>
                  <textarea 
                    id="event-desc"
                    required
                    className="w-full px-4 py-2 bg-brand-bg border border-brand-border rounded-xl outline-none focus:border-brand-primary transition-colors resize-none h-24"
                    placeholder="What will happen at this event?"
                    value={newEvent.description}
                    onChange={e => setNewEvent({...newEvent, description: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="event-date" className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Date</label>
                    <input 
                      id="event-date"
                      required
                      type="date"
                      className="w-full px-4 py-2 bg-brand-bg border border-brand-border rounded-xl outline-none focus:border-brand-primary transition-colors"
                      value={newEvent.date}
                      onChange={e => setNewEvent({...newEvent, date: e.target.value})}
                    />
                  </div>
                  <div>
                    <label htmlFor="event-time" className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Time</label>
                    <input 
                      id="event-time"
                      required
                      type="time"
                      className="w-full px-4 py-2 bg-brand-bg border border-brand-border rounded-xl outline-none focus:border-brand-primary transition-colors"
                      value={newEvent.time}
                      onChange={e => setNewEvent({...newEvent, time: e.target.value})}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Type</label>
                  <div className="flex space-x-4">
                    <button 
                      type="button"
                      onClick={() => setNewEvent({...newEvent, type: 'online'})}
                      className={`flex-1 py-2 rounded-xl border font-bold text-sm transition-all ${
                        newEvent.type === 'online' ? 'bg-brand-primary text-white border-brand-primary' : 'bg-white text-gray-500 border-brand-border'
                      }`}
                    >
                      Online
                    </button>
                    <button 
                      type="button"
                      onClick={() => setNewEvent({...newEvent, type: 'in-person'})}
                      className={`flex-1 py-2 rounded-xl border font-bold text-sm transition-all ${
                        newEvent.type === 'in-person' ? 'bg-brand-primary text-white border-brand-primary' : 'bg-white text-gray-500 border-brand-border'
                      }`}
                    >
                      In-Person
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">
                    {newEvent.type === 'online' ? 'Meeting Link' : 'Location'}
                  </label>
                  <div className="relative">
                    <input 
                      required
                      type="text"
                      className="w-full px-4 py-2 bg-brand-bg border border-brand-border rounded-xl outline-none focus:border-brand-primary transition-colors"
                      placeholder={newEvent.type === 'online' ? "Zoom/Google Meet link" : "Street address or venue"}
                      value={newEvent.location}
                      onChange={e => {
                        setNewEvent({...newEvent, location: e.target.value});
                        if (newEvent.type === 'in-person') setLocationSearch(e.target.value);
                      }}
                    />
                    {newEvent.type === 'in-person' && locationSuggestions.length > 0 && (
                      <div className="absolute bottom-full mb-2 left-0 w-full bg-white border border-brand-border rounded-xl shadow-xl z-50 overflow-hidden">
                        {locationSuggestions.map(loc => (
                          <button
                            key={loc}
                            type="button"
                            onClick={() => {
                              setNewEvent({...newEvent, location: loc});
                              setLocationSuggestions([]);
                            }}
                            className="w-full text-left px-4 py-2 text-sm hover:bg-brand-bg transition-colors border-b border-brand-border last:border-0"
                          >
                            {loc}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                
                <button 
                  type="submit"
                  disabled={creating}
                  className="w-full btn-primary py-3 mt-4 flex items-center justify-center space-x-2"
                >
                  {creating ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>Create Event</span>}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
