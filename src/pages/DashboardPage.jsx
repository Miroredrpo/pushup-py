import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../services/supabase';

const DashboardPage = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('sessions')
          .select('*')
          .eq('user_id', user.id)
          .order('started_at', { ascending: false });

        if (error) throw error;
        setSessions(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchSessions();
    }
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const handleDelete = async (sessionId) => {
    if (window.confirm('Are you sure you want to delete this session?')) {
      const { error } = await supabase.from('sessions').delete().eq('id', sessionId);
      if (error) {
        console.error('Error deleting session:', error);
      } else {
        setSessions(sessions.filter((session) => session.id !== sessionId));
      }
    }
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Total Reps', 'Duration (s)'];
    const rows = sessions.map(session => [
      new Date(session.started_at).toLocaleString(),
      session.total_reps,
      session.duration_seconds?.toFixed(2),
    ]);

    let csvContent = "data:text/csv;charset=utf-8,"
        + headers.join(",") + "\n"
        + rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "pushup_sessions.csv");
    document.body.appendChild(link);
    link.click();
  };

  const lifetimeStats = sessions.reduce(
    (acc, session) => {
      acc.totalReps += session.total_reps;
      if (session.total_reps > acc.bestSession) {
        acc.bestSession = session.total_reps;
      }
      return acc;
    },
    { totalReps: 0, bestSession: 0 }
  );
  lifetimeStats.avgReps = sessions.length > 0 ? (lifetimeStats.totalReps / sessions.length).toFixed(2) : 0;


  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div>
          <Link to="/app" className="mr-4 text-blue-500 hover:underline">
            Go to App
          </Link>
          <button
            onClick={handleSignOut}
            className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
          >
            Sign Out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-bold">Total Reps</h3>
          <p className="text-3xl">{lifetimeStats.totalReps}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-bold">Best Session</h3>
          <p className="text-3xl">{lifetimeStats.bestSession}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-bold">Average Reps</h3>
          <p className="text-3xl">{lifetimeStats.avgReps}</p>
        </div>
      </div>

      {loading && <p>Loading sessions...</p>}
      {error && <p className="text-red-500">Error: {error}</p>}

      {!loading && !error && sessions.length === 0 && (
        <p>You haven't recorded any sessions yet.</p>
      )}

      {!loading && !error && sessions.length > 0 && (
        <>
          <div className="mb-4">
            <button
              onClick={exportToCSV}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              Export to CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white rounded-lg shadow">
              <thead>
                <tr className="w-full bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
                  <th className="py-3 px-6 text-left">Date</th>
                  <th className="py-3 px-6 text-left">Total Reps</th>
                  <th className="py-3 px-6 text-center">Duration (s)</th>
                  <th className="py-3 px-6 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="text-gray-600 text-sm font-light">
                {sessions.map((session) => (
                  <tr key={session.id} className="border-b border-gray-200 hover:bg-gray-100">
                    <td className="py-3 px-6 text-left whitespace-nowrap">
                      {new Date(session.started_at).toLocaleString()}
                    </td>
                    <td className="py-3 px-6 text-left">{session.total_reps}</td>
                    <td className="py-3 px-6 text-center">{session.duration_seconds?.toFixed(2)}</td>
                    <td className="py-3 px-6 text-center">
                      <button
                        onClick={() => navigate(`/dashboard/session/${session.id}`)}
                        className="text-blue-500 hover:underline"
                      >
                        Details
                      </button>
                      <button
                        onClick={() => handleDelete(session.id)}
                        className="ml-4 text-red-500 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardPage;
