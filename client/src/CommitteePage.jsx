import { useState, useEffect } from 'react';
import AddMemberModal from './AddMemberModal';
import Dashboard from './Dashboard';
import RecordPaymentModal from './RecordPaymentModal';

const API = 'http://localhost:5000/api';

function formatMoney(amount) {
  return `PKR ${Number(amount).toLocaleString('en-US')}`;
}

function CommitteePage({ committeeId, onBack }) {
  const [committee, setCommittee] = useState(null);
  const [members, setMembers] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [showPay, setShowPay] = useState(false);

  function loadMembers() {
    fetch(`${API}/committees/${committeeId}/members`)
      .then((res) => res.json())
      .then((data) => setMembers(data));
  }

  useEffect(() => {
    fetch(`${API}/committees/${committeeId}`)
      .then((res) => res.json())
      .then((data) => setCommittee(data));
    loadMembers();
  }, [committeeId]);

  function handleAdded() {
    setShowAdd(false);
    loadMembers();
    setRefreshKey((k) => k + 1);
  }

  function handleRecorded() {
    setShowPay(false);
    setRefreshKey((k) => k + 1);
  }

  async function handleDelete(member) {
    if (!window.confirm(`Remove ${member.name} from this committee?`)) return;
    const res = await fetch(`${API}/committees/${committeeId}/members/${member._id}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error);
      return;
    }
    loadMembers();
    setRefreshKey((k) => k + 1);
  }

  if (!committee) {
    return <p className="muted">Loading...</p>;
  }

  return (
    <div>
      <button className="btn btn-light back" onClick={onBack}>Back</button>
      <h2>{committee.name}</h2>
      <p className="muted">
        {formatMoney(committee.amount)} · {committee.cycleType} · {committee.memberCount} members
      </p>
      <button className="btn back" onClick={() => setShowPay(true)}>Record payment</button>

      <div className="layout">
        <div className="layout-main">
          <Dashboard committeeId={committeeId} memberCount={committee.memberCount} refreshKey={refreshKey} />
        </div>

        <div className="layout-side">
          <div className="row">
            <h3>Members</h3>
            <button className="btn" onClick={() => setShowAdd(true)}>Add member</button>
          </div>

          {members.length === 0 && <p className="muted">No members yet.</p>}
          {members.map((m) => (
            <div className="card" key={m._id}>
              <h3>{m.turnNumber}. {m.name}</h3>
              <p className="muted">{m.phone}</p>
              <button className="btn btn-light" onClick={() => handleDelete(m)}>Remove</button>
            </div>
          ))}
        </div>
      </div>

      {showAdd && (
        <AddMemberModal
          committeeId={committeeId}
          nextTurn={members.length + 1}
          onClose={() => setShowAdd(false)}
          onAdded={handleAdded}
        />
      )}
      {showPay && (
        <RecordPaymentModal
          committeeId={committeeId}
          members={members}
          memberCount={committee.memberCount}
          onClose={() => setShowPay(false)}
          onRecorded={handleRecorded}
        />
      )}
    </div>
  );
}

export default CommitteePage;