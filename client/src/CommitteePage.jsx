import { useState, useEffect } from 'react';
import AddMemberModal from './AddMemberModal';
import Dashboard from './Dashboard';
import RecordPaymentModal from './RecordPaymentModal';
import ConfirmModal from './ConfirmModal';
import Loading from './Loading';

const API = 'http://localhost:5000/api';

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

function CommitteePage({ committeeId, onBack }) {
  const [committee, setCommittee] = useState(null);
  const [members, setMembers] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [showPay, setShowPay] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [removeError, setRemoveError] = useState('');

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

  function askRemove(member) {
    setRemoveError('');
    setRemoving(member);
  }

  async function confirmRemove() {
    const res = await fetch(`${API}/committees/${committeeId}/members/${removing._id}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (!res.ok) {
      setRemoveError(data.error);
      return;
    }
    setRemoving(null);
    loadMembers();
    setRefreshKey((k) => k + 1);
  }

  if (!committee) {
        return <Loading />;
  }

  return (
    <div>
      <button className="back-link" onClick={onBack}>← Your committees</button>

      <div className="page-head">
        <div>
          <h2>{committee.name}</h2>
          <div>
            <span className="chip">{formatMoney(committee.amount)}</span>
            <span className="chip">{committee.cycleType}</span>
            <span className="chip">{committee.memberCount} members</span>
          </div>
        </div>
        <button className="btn" onClick={() => setShowPay(true)}>Record payment</button>
      </div>

      <div className="layout">
        <div className="layout-main">
          <Dashboard committeeId={committeeId} memberCount={committee.memberCount} refreshKey={refreshKey} />
        </div>

        <div className="layout-side">
          <div className="card">
            <div className="row">
              <h3>Manage members</h3>
              <button
                className="btn"
                onClick={() => setShowAdd(true)}
                disabled={members.length >= committee.memberCount}
              >
                Add
              </button>
            </div>
            <p className="muted small">{members.length} of {committee.memberCount} added</p>

            {members.length === 0 && <p className="muted">No members yet.</p>}
            {members.map((m) => (
              <div className="member-row" key={m._id}>
                <div className="member-left">
                  <div className="avatar">{initials(m.name)}</div>
                  <div>
                    <p className="member-name">{m.turnNumber}. {m.name}</p>
                    <p className="member-sub">{m.phone}</p>
                  </div>
                </div>
                <button className="remove-btn" onClick={() => askRemove(m)}>Remove</button>
              </div>
            ))}
          </div>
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
      {removing && (
        <ConfirmModal
          title="Remove member"
          message={`Remove ${removing.name} from this committee?`}
          confirmLabel="Remove"
          error={removeError}
          onConfirm={confirmRemove}
          onCancel={() => setRemoving(null)}
        />
      )}
    </div>
  );
}

export default CommitteePage;