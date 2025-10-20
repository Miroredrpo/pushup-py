import React, { useState, useCallback, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate, Link } from 'react-router-dom';
import CameraFeed from './CameraFeed';
import { processPose } from '../utils/pushupLogic';
import { supabase } from '../services/supabase';

const AppLayout = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [repCount, setRepCount] = useState(0);
  const [currentState, setCurrentState] = useState('up');
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const repEvents = useRef([]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const onPoseUpdate = useCallback((landmarks) => {
    if (sessionActive && landmarks) {
      const { repCount: newRepCount, currentState: newState, lastDownTime } = processPose(landmarks);
      if (newRepCount > repCount) {
        // A new rep has been completed
        const repEvent = {
          session_id: sessionId,
          user_id: user.id,
          rep_number: newRepCount,
          down_ts: lastDownTime,
          up_ts: new Date(),
          angle_left: 0, // Placeholder
          angle_right: 0, // Placeholder
        };
        repEvents.current.push(repEvent);
      }
      setRepCount(newRepCount);
      setCurrentState(newState);
    }
  }, [sessionActive, repCount, sessionId, user]);

  const handleStartSession = async () => {
    setRepCount(0);
    setCurrentState('up');
    repEvents.current = [];

    const { data, error } = await supabase
      .from('sessions')
      .insert([{ user_id: user.id, started_at: new Date() }])
      .select();

    if (error) {
      console.error('Error starting session:', error);
    } else {
      setSessionId(data[0].id);
      setSessionActive(true);
    }
  };

  const handleStopSession = async () => {
    setSessionActive(false);
    const ended_at = new Date();
    const { error: sessionError } = await supabase
      .from('sessions')
      .update({
        ended_at,
        total_reps: repCount,
        duration_seconds: (ended_at - new Date(repEvents.current[0]?.down_ts || ended_at)) / 1000,
      })
      .eq('id', sessionId);

    if (sessionError) {
      console.error('Error updating session:', sessionError);
    }

    if (repEvents.current.length > 0) {
      const { error: repEventsError } = await supabase.from('rep_events').insert(repEvents.current);
      if (repEventsError) {
        console.error('Error inserting rep events:', repEventsError);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow p-4">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">Push-up Counter</h1>
          <div>
            <Link to="/dashboard" className="mr-4 text-blue-500 hover:underline">
              Dashboard
            </Link>
            <button
              onClick={handleSignOut}
              className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>
      <main className="container mx-auto p-4 flex flex-col md:flex-row gap-4">
        <div className="w-full md:w-2/3">
          <CameraFeed onPoseUpdate={onPoseUpdate} sessionActive={sessionActive} />
        </div>
        <div className="w-full md:w-1/3 bg-white p-4 rounded-lg shadow">
          <h2 className="text-xl font-bold mb-4">Session Info</h2>
          <div className="text-center">
            <p className="text-6xl font-bold">{repCount}</p>
            <p className="text-gray-500">Reps</p>
            <p className="mt-2 text-lg">State: <span className="font-semibold">{currentState}</span></p>
          </div>
          <div className="mt-4">
            <button
              onClick={handleStartSession}
              disabled={sessionActive}
              className="w-full bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded mb-2 disabled:bg-gray-400"
            >
              Start Session
            </button>
            <button
              onClick={handleStopSession}
              disabled={!sessionActive}
              className="w-full bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded disabled:bg-gray-400"
            >
              Stop Session
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AppLayout;
