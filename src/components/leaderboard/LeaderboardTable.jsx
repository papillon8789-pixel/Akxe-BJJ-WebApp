const BELT_COLORS = {
  white:  { bg: '#e5e7eb', label: 'White Belt',  text: '#000' },
  blue:   { bg: '#3b82f6', label: 'Blue Belt',   text: '#fff' },
  purple: { bg: '#a855f7', label: 'Purple Belt', text: '#fff' },
  brown:  { bg: '#92400e', label: 'Brown Belt',  text: '#fff' },
  black:  { bg: '#1f1f1f', label: 'Black Belt',  text: '#fff', border: '1px solid #555' },
};

function RankNumber({ rank }) {
  if (rank === 1) return (
    <div className="w-7 text-center flex flex-col items-center flex-shrink-0">
      <span className="font-bold text-[#d4af37] text-base leading-none">1</span>
      <span className="text-sm leading-none mt-0.5">👑</span>
    </div>
  );
  if (rank === 2) return <div className="w-7 text-center font-bold text-[#9ca3af] flex-shrink-0">{rank}</div>;
  if (rank === 3) return <div className="w-7 text-center font-bold text-[#cd7f32] flex-shrink-0">{rank}</div>;
  return <div className="w-7 text-center text-gray-600 text-sm flex-shrink-0">{rank}</div>;
}

function Avatar({ name, rank, isMe }) {
  const initial = name ? name.charAt(0).toUpperCase() : '?';
  let bg = 'bg-gray-800 text-gray-500';
  if (isMe) bg = 'bg-gradient-to-br from-primo-red to-red-700 text-white';
  else if (rank === 1) bg = 'bg-gradient-to-br from-[#d4af37] to-[#b8960c] text-black';
  else if (rank === 2) bg = 'bg-gradient-to-br from-[#9ca3af] to-[#6b7280] text-white';
  else if (rank === 3) bg = 'bg-gradient-to-br from-[#cd7f32] to-[#a0522d] text-white';

  return (
    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-base flex-shrink-0 ${bg}`}>
      {initial}
    </div>
  );
}

function BeltBar({ belt }) {
  const b = BELT_COLORS[belt] || BELT_COLORS.white;
  return (
    <div className="flex items-center gap-1.5 mt-1">
      <div
        className="h-1.5 w-12 rounded-full flex-shrink-0"
        style={{ background: b.bg, border: b.border || 'none' }}
      />
      <span className="text-xs text-gray-600">{b.label}</span>
    </div>
  );
}

function RankRow({ entry, isMe }) {
  return (
    <div className={`flex items-center gap-3 rounded-xl px-4 py-3 border transition-colors ${
      isMe
        ? 'bg-[#1a0f0f] border-primo-red'
        : 'bg-card-bg border-gray-800 hover:border-gray-700'
    }`}>
      <RankNumber rank={entry.rank} />
      <Avatar name={entry.displayName} rank={entry.rank} isMe={isMe} />
      <div className="flex-1 min-w-0">
        <div className={`font-semibold text-sm truncate ${isMe ? 'text-primo-red' : 'text-white'}`}>
          {isMe ? `Du (${entry.displayName})` : entry.displayName}
        </div>
        <BeltBar belt={entry.belt} />
      </div>
      <div className="text-right flex-shrink-0">
        <div className={`text-lg font-bold ${isMe ? 'text-primo-red' : 'text-white'}`}>
          {entry.sessionCount}
        </div>
        <div className="text-xs text-gray-600">Sessions</div>
      </div>
    </div>
  );
}

export default function LeaderboardTable({ rankings, myStatus }) {
  const myDisplayName = myStatus?.displayName;

  // Find if "me" is in top 50
  const myEntryInList = myStatus?.isOptedIn
    ? rankings.find(r => r.displayName === myDisplayName)
    : null;

  // Show "my rank" separately at bottom if not in visible list
  const showMyRankSeparately = myStatus?.isOptedIn && !myEntryInList && myStatus.myRank > rankings.length;

  if (rankings.length === 0) {
    return (
      <div className="text-center py-10 text-gray-600">
        <div className="text-4xl mb-3">🏆</div>
        <p className="text-sm">Noch keine Teilnehmer.</p>
        <p className="text-xs mt-1">Sei der Erste!</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {rankings.map((entry) => (
        <RankRow
          key={entry.rank}
          entry={entry}
          isMe={myStatus?.isOptedIn && entry.displayName === myDisplayName}
        />
      ))}

      {showMyRankSeparately && (
        <>
          <div className="border-t border-dashed border-gray-800 my-1" />
          <RankRow
            entry={{
              rank: myStatus.myRank,
              displayName: myStatus.displayName,
              belt: myStatus.belt,
              sessionCount: myStatus.mySessionCount,
            }}
            isMe={true}
          />
        </>
      )}
    </div>
  );
}
