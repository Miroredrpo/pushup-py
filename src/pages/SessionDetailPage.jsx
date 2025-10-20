import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { useAuth } from '../hooks/useAuth';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const SessionDetailPage = () => {
  const { sessionId } = useParams();
  const { user } = useAuth();
  const [session, setSession] = useState(null);
  const [repEvents, setRepEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSessionDetails = async () => {
      try {
        setLoading(true);
        const { data: sessionData, error: sessionError } = await supabase
          .from('sessions')
          .select('*')
          .eq('id', sessionId)
          .eq('user_id', user.id)
          .single();

        if (sessionError) throw sessionError;
        setSession(sessionData);

        const { data: repEventsData, error: repEventsError } = await supabase
          .from('rep_events')
          .select('*')
          .eq('session_id', sessionId)
          .order('rep_number', { ascending: true });

        if (repEventsError) throw repEventsError;
        setRepEvents(repEventsData);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    if (user && sessionId) {
      fetchSessionDetails();
    }
  }, [user, sessionId]);

  if (loading) return <p>Loading session details...</p>;
  if (error) return <p className="text-red-500">Error: {error}</p>;
  if (!session) return <p>Session not found.</p>;

  const chartData = repEvents.map(event => ({
    name: `Rep ${event.rep_number}`,
    'Time (s)': (new Date(event.up_ts) - new Date(session.started_at)) / 1000,
  }));

  return (
    <div className="p-4">
      <Link to="/dashboard" className="text-blue-500 hover:underline mb-4 block">&larr; Back to Dashboard</Link>
      <h1 className="text-2xl font-bold">Session Details</h1>
      <p><strong>Date:</strong> {new Date(session.started_at).toLocaleString()}</p>
      <p><strong>Total Reps:</strong> {session.total_reps}</p>
      <p><strong>Duration:</strong> {session.duration_seconds?.toFixed(2)} seconds</p>

      <div className="mt-8">
        <h2 className="text-xl font-bold mb-4">Rep Timings</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="Time (s)" stroke="#8884d8" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-bold mb-4">Rep Events</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white rounded-lg shadow">
            <thead>
              <tr className="w-full bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
                <th className="py-3 px-6 text-left">Rep #</th>
                <th className="py-3 px-6 text-left">Down Timestamp</th>
                <th className="py-3 px-6 text-left">Up Timestamp</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 text-sm font-light">
              {repEvents.map((event) => (
                <tr key={event.id} className="border-b border-gray-200 hover:bg-gray-100">
                  <td className="py-3 px-6 text-left">{event.rep_number}</td>
                  <td className="py-3 px-6 text-left">{new Date(event.down_ts).toLocaleTimeString()}</td>
                  <td className="py-3 px-6 text-left">{new Date(event.up_ts).toLocaleTimeString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SessionDetailPage;
