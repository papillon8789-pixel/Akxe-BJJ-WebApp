import { useState } from 'react';

const BELT_OPTIONS = [
  { key: 'white',  label: 'White',  color: '#e5e7eb', textColor: '#000' },
  { key: 'blue',   label: 'Blue',   color: '#3b82f6', textColor: '#fff' },
  { key: 'purple', label: 'Purple', color: '#a855f7', textColor: '#fff' },
  { key: 'brown',  label: 'Brown',  color: '#92400e', textColor: '#fff' },
  { key: 'black',  label: 'Black',  color: '#1f1f1f', textColor: '#fff', border: '1px solid #555' },
];

export default function LeaderboardOptIn({ isOptedIn, displayName, belt, onJoin, onLeave }) {
  const [showModal, setShowModal] = useState(false);
  const [inputName, setInputName] = useState('');
  const [selectedBelt, setSelectedBelt] = useState('purple');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleJoin = async () => {
    if (!inputName.trim()) {
      setError('Bitte einen Anzeigenamen eingeben');
      return;
    }
    if (inputName.trim().length > 20) {
      setError('Max. 20 Zeichen');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      await onJoin(inputName.trim(), selectedBelt);
      setShowModal(false);
      setInputName('');
    } catch (e) {
      setError('Fehler beim Beitreten. Bitte versuche es erneut.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLeave = async () => {
    if (!window.confirm('Möchtest du das Leaderboard wirklich verlassen?\nDu kannst jederzeit wieder beitreten.')) return;
    await onLeave();
  };

  if (isOptedIn) {
    return (
      <div className="text-center mt-2">
        <button
          onClick={handleLeave}
          className="text-xs text-gray-600 border border-gray-800 rounded-lg px-4 py-2 hover:border-primo-red hover:text-primo-red transition-colors"
        >
          Leaderboard verlassen
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Opt-In Banner */}
      <div className="bg-card-bg border border-gray-800 rounded-xl p-5 text-center mt-2">
        <div className="text-3xl mb-3">🏆</div>
        <h3 className="font-bold text-white mb-2">Mach mit!</h3>
        <p className="text-sm text-gray-500 mb-4 leading-relaxed">
          Tritt dem Leaderboard bei und sieh wo du im Gym-Ranking stehst.<br />
          Nur dein selbst gewählter Name wird angezeigt.
        </p>
        <button
          onClick={() => setShowModal(true)}
          className="w-full py-3 bg-gradient-to-r from-primo-red to-red-700 text-white font-bold rounded-xl hover:opacity-90 transition-opacity"
        >
          Jetzt mitmachen
        </button>
      </div>

      {/* Consent Modal */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/85 flex items-end justify-center z-50"
          onClick={(e) => e.target === e.currentTarget && setShowModal(false)}
        >
          <div className="bg-[#161616] border border-gray-800 rounded-t-2xl p-6 w-full max-w-lg pb-10">
            {/* Handle */}
            <div className="w-9 h-1 bg-gray-700 rounded-full mx-auto mb-5" />

            <h2 className="text-lg font-bold text-white mb-1">🏆 Leaderboard beitreten</h2>
            <p className="text-sm text-gray-500 mb-5 leading-relaxed">
              Wähle deinen Anzeigenamen und deinen Gürtel.
            </p>

            {/* Display Name Input */}
            <label className="block text-xs text-gray-600 uppercase tracking-widest mb-2">
              Dein Anzeigename
            </label>
            <input
              type="text"
              value={inputName}
              onChange={(e) => setInputName(e.target.value)}
              placeholder="z.B. Max M."
              maxLength={20}
              className="w-full bg-app-bg border border-gray-700 rounded-xl px-4 py-3 text-white text-base mb-1 focus:outline-none focus:border-primo-red"
              autoFocus
            />
            <p className="text-xs text-gray-700 mb-5">
              Max. 20 Zeichen · Tipp: Vorname + erster Buchstabe Nachname
            </p>

            {/* Belt Selector */}
            <label className="block text-xs text-gray-600 uppercase tracking-widest mb-3">
              Dein Gürtel
            </label>
            <div className="flex gap-2 mb-5">
              {BELT_OPTIONS.map((b) => (
                <button
                  key={b.key}
                  onClick={() => setSelectedBelt(b.key)}
                  className={`flex-1 bg-app-bg border rounded-xl py-3 flex flex-col items-center gap-1.5 transition-all ${
                    selectedBelt === b.key
                      ? 'border-primo-red bg-[#1a0f0f]'
                      : 'border-gray-800 hover:border-gray-600'
                  }`}
                >
                  <div
                    className="w-9 h-2 rounded-full"
                    style={{ background: b.color, border: b.border || 'none' }}
                  />
                  <span className={`text-xs ${selectedBelt === b.key ? 'text-white' : 'text-gray-600'}`}>
                    {b.label}
                  </span>
                </button>
              ))}
            </div>

            {/* Info Box */}
            <div className="bg-app-bg border border-gray-800 rounded-xl p-4 mb-5">
              <p className="text-xs font-semibold text-gray-400 mb-2">Was wird geteilt?</p>
              <div className="space-y-1.5 text-xs text-gray-600 leading-relaxed">
                <div>✅ Dein Anzeigename + Gürtelfarbe</div>
                <div>✅ Anzahl deiner Trainingseinheiten (letzte 30 Tage)</div>
                <div>❌ Deine Email-Adresse — wird nie angezeigt</div>
                <div>↩️ Du kannst jederzeit wieder austreten</div>
              </div>
            </div>

            {error && (
              <p className="text-xs text-primo-red mb-3">{error}</p>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 bg-card-bg border border-gray-700 rounded-xl py-3 text-gray-500 text-sm"
              >
                Abbrechen
              </button>
              <button
                onClick={handleJoin}
                disabled={isLoading}
                className="flex-[2] bg-gradient-to-r from-primo-red to-red-700 rounded-xl py-3 text-white font-bold text-sm disabled:opacity-50"
              >
                {isLoading ? 'Wird gespeichert...' : '✅ Mitmachen'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
