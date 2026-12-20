import { useState, useEffect } from 'react';
import MessageModal from './MessageModal';

const API = 'http://localhost:5000/api';

function formatMoney(amount) {
  return `PKR ${Number(amount).toLocaleString('en-US')}`;
}

function Dashboard({ committeeId, memberCount, refreshKey }) {
  const [cycle, setCycle] = useState(1);
  const [data, setData] = useState(null);
  const [cycles, setCycles] = useState([]);
  const [showMsg, setShowMsg] = useState(false);

  useEffect(() => {
    fetch(`${API}/committees/${committeeId}/dashboard?cycle=${cycle}`)
      .then((res) => res.json())
      .then((d) => setData(d));
  }, [committeeId, cycle, refreshKey]);

  useEffect(() => {
    fetch(`${API}/committees/${committeeId}/cycles`)
      .then((res) => res.json())
      .then((c) => {
        setCycles(c);
        const started = c.filter((x) => x.started);
        if (started.length > 0) setCycle(started[started.length - 1].cycle);
      });
  }, [committeeId]);

  if (!data) {
    return <p className="muted">Loading dashboard...</p>;
  }

  const targetPot = data.amountPerMember * memberCount;
  const percent = targetPot > 0 ? Math.round((data.totalCollected / targetPot) * 100) : 0;

  return (
    <div className="card">
      <div className="row">
        <h3>Cycle dashboard</h3>
        <select value={cycle} onChange={(e) => setCycle(Number(e.target.value))}>
          {cycles.map((c) => (
            <option key={c.cycle} value={c.cycle}>
              Cycle {c.cycle} · {new Date(c.start).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
            </option>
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

      <button className="btn" onClick={() => setShowMsg(true)}>Generate message</button>

      {showMsg && (
        <MessageModal
          data={data}
          targetPot={targetPot}
          formatMoney={formatMoney}
          onClose={() => setShowMsg(false)}
        />
      )}
    </div>
  );
}

export default Dashboard;