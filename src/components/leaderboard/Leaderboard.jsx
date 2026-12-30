import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import LeaderboardTable from './LeaderboardTable';
import LeaderboardOptIn from './LeaderboardOptIn';

const WORKER_URL = import.meta.env.VITE_WORKER_URL;

export default function Leaderboard() {
  const { token } = useAuth();
  const [rankings, setRankings] = useState([]);
  const [myStatus, setMyStatus] = useState(null); // { isOptedIn, displayName, belt, myRank, mySessionCount }
  const [participantCount, setParticipantCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const authHeaders = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  };

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [rankingsRes, statusRes] = await Promise.all([
        fetch(`${WORKER_URL}/api/leaderboard/rankings`, { headers: authHeaders }),
        fetch(`${WORKER_URL}/api/leaderboard/my-status`, { headers: authHeaders }),
      ]);

      if (rankingsRes.ok) {
        const data = await rankingsRes.json();
        setRankings(data.rankings || []);
        setParticipantCount(data.participantCount || 0);
      }

      if (statusRes.ok) {
        const data = await statusRes.json();
        setMyStatus(data);
      }
    } catch (e) {
      setError('Leaderboard konnte nicht geladen werden.');
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleJoin = async (displayName, belt) => {
    const res = await fetch(`${WORKER_URL}/api/leaderboard/join`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ displayName, belt }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to join');
    }
    await fetchData();
  };

  const handleLeave = async () => {
    const res = await fetch(`${WORKER_URL}/api/leaderboard/leave`, {
      method: 'POST',
      headers: authHeaders,
    });
    if (res.ok) {
      await fetchData();
    }
  };

  return (
    <div className="px-4 py-4 max-w-2xl mx-auto">

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-white">🏆 Gym Leaderboard</h2>
          <p className="text-xs text-gray-600 mt-0.5">
            {participantCount} {participantCount === 1 ? 'Mitglied nimmt' : 'Mitglieder nehmen'} teil
          </p>
        </div>
        <div className="bg-card-bg border border-gray-800 rounded-full px-3 py-1 text-xs text-gray-500 flex items-center gap-1.5 mt-1">
          <span>📅</span>
          <span className="text-primo-red font-semibold">Last 30 Days</span>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primo-red" />
        </div>
      )}

      {/* Error */}
      {!isLoading && error && (
        <div className="text-center py-10">
          <p className="text-gray-600 text-sm mb-3">{error}</p>
          <button
            onClick={fetchData}
            className="text-xs text-primo-red border border-primo-red rounded-lg px-4 py-2"
          >
            Erneut versuchen
          </button>
        </div>
      )}

      {/* Rankings */}
      {!isLoading && !error && (
        <>
          <LeaderboardTable rankings={rankings} myStatus={myStatus} />

          <div className="mt-4">
            <LeaderboardOptIn
              isOptedIn={myStatus?.isOptedIn || false}
              displayName={myStatus?.displayName}
              belt={myStatus?.belt}
              onJoin={handleJoin}
              onLeave={handleLeave}
            />
          </div>
        </>
      )}
    </div>
  );
}
