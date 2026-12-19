import { useState, useEffect } from 'react';

const API = 'http://localhost:5000/api';

function formatMoney(amount) {
  return `PKR ${Number(amount).toLocaleString('en-US')}`;
}

function Dashboard({ committeeId, memberCount, refreshKey }) {
  const [cycle, setCycle] = useState(1);
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch(`${API}/committees/${committeeId}/dashboard?cycle=${cycle}`)
      .then((res) => res.json())
      .then((d) => setData(d));
  }, [committeeId, cycle, refreshKey]);

  if (!data) {
    return <p className="muted">Loading dashboard...</p>;
  }

  const targetPot = data.amountPerMember * memberCount;
  const percent = targetPot > 0 ? Math.round((data.totalCollected / targetPot) * 100) : 0;
  const cycleNumbers = Array.from({ length: memberCount }, (_, i) => i + 1);

  return (
    <div className="card">
      <div className="row">
        <h3>Cycle dashboard</h3>
        <select value={cycle} onChange={(e) => setCycle(Number(e.target.value))}>
          {cycleNumbers.map((n) => (
            <option key={n} value={n}>Cycle {n}</option>
          ))}
        </select>
      </div>

      <div className="payout">
        <p className="muted">Receives payout</p>
        <p className="payout-name">{data.payoutTo || `No member has turn ${cycle} yet`}</p>
      </div>

      <p className="muted">
        Collected {formatMoney(data.totalCollected)} of {formatMoney(targetPot)} ({percent}%)
      </p>
      <div className="bar">
        <div className="bar-fill" style={{ width: `${percent}%` }}></div>
      </div>

      {data.members.map((m) => (
        <div className="member-row" key={m.turnNumber}>
          <span>{m.turnNumber}. {m.member}</span>
          <span className={`pill pill-${m.status}`}>
            {m.status === 'paid' ? 'paid' : `owes ${formatMoney(m.owed)}`}
          </span>
        </div>
      ))}
    </div>
  );
}

export default Dashboard;