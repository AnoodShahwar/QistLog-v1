import { useState, useEffect, useRef, Fragment } from 'react';
import MessageModal from './MessageModal';
import CountUp from './CountUp';
import Loading from './Loading';
import { API } from './api';

function formatMoney(amount) {
  return `PKR ${Number(amount).toLocaleString('en-US')}`;
}

function initials(name) {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function Dashboard({ committeeId, memberCount, refreshKey }) {
  const [cycle, setCycle] = useState(1);
  const [data, setData] = useState(null);
  const [cycles, setCycles] = useState([]);
  const [showMsg, setShowMsg] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const initialised = useRef(false);
  const prev = useRef(null);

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
        if (!initialised.current) {
          initialised.current = true;
          const started = c.filter((x) => x.started);
          if (started.length > 0) setCycle(started[started.length - 1].cycle);
        }
      });
  }, [committeeId, refreshKey]);

  useEffect(() => {
    if (!data) return;
    const target = data.amountPerMember * memberCount;
    const complete = target > 0 && data.totalCollected >= target;
    if (prev.current && prev.current.cycle === data.cycle && !prev.current.complete && complete) {
      setCelebrate(true);
      setTimeout(() => setCelebrate(false), 2500);
    }
    prev.current = { cycle: data.cycle, complete };
  }, [data, memberCount]);

  if (!data) {
    return <Loading />;
  }

  const targetPot = data.amountPerMember * memberCount;
  const percent = targetPot > 0 ? Math.round((data.totalCollected / targetPot) * 100) : 0;
  const nextCycle = cycles.find((c) => c.cycle === cycle + 1);

  function dotClass(c) {
    let cls = 'tl-dot';
    if (c.complete) cls += ' tl-done';
    else if (!c.started) cls += ' tl-future';
    else cls += ' tl-open';
    if (c.cycle === cycle) cls += ' tl-current';
    return cls;
  }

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

      <div className="timeline">
        {cycles.map((c, i) => (
          <Fragment key={c.cycle}>
            {i > 0 && <div className={`tl-line ${cycles[i - 1].complete ? 'tl-line-done' : ''}`}></div>}
            <button className={dotClass(c)} onClick={() => setCycle(c.cycle)} aria-label={`Cycle ${c.cycle}`}>
              {c.complete ? '✓' : c.cycle}
            </button>
          </Fragment>
        ))}
      </div>

      <div className={`pot ${celebrate ? 'pot-glow' : ''}`}>
        {celebrate && (
          <div className="confetti" aria-hidden="true">
            {Array.from({ length: 14 }, (_, i) => <span key={i} style={{ '--i': i }}></span>)}
          </div>
        )}
        <p className="pot-label">Total pot</p>
        <p className="pot-amount"><CountUp value={targetPot} format={formatMoney} /></p>
        <p className="pot-sub">
          Cycle {cycle} of {memberCount}
          {nextCycle && ` · next cycle opens ${new Date(nextCycle.start).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`}
        </p>
        <div className="bar">
          <div className="bar-fill" style={{ width: `${percent}%` }}></div>
        </div>
        <p className="pot-sub">Collected <CountUp value={data.totalCollected} format={formatMoney} /> ({percent}%)</p>
      </div>

      {!data.payoutTo && <p className="muted">No member has turn {cycle} yet</p>}

      {data.members.map((m) => {
        const isPayout = m.turnNumber === cycle;
        return (
          <div className="member-row" key={m.turnNumber}>
            <div className="member-left">
              <div className={`avatar ring-${m.status} ${isPayout ? 'ring-payout' : ''}`}>
                {initials(m.member)}
              </div>
              <div>
                <p className="member-name">{m.member}</p>
                <p className={`member-sub ${isPayout ? 'payout-tag' : ''}`}>
                  {isPayout ? 'receives the pot' : `Turn ${m.turnNumber}`}
                </p>
              </div>
            </div>
            <span className={`pill pill-${m.status}`}>
              {m.status === 'paid' ? 'paid' : `owes ${formatMoney(m.owed)}`}
            </span>
          </div>
        );
      })}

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