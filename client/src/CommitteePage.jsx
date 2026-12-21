import { useState, useEffect } from 'react';
import AddMemberModal from './AddMemberModal';
import Dashboard from './Dashboard';
import RecordPaymentModal from './RecordPaymentModal';
import ConfirmModal from './ConfirmModal';
import Loading from './Loading';
import EditMemberModal from './EditMemberModal';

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

function CommitteePage({ committeeId, onBack, onDeleted }) {
  const [committee, setCommittee] = useState(null);
  const [members, setMembers] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [showPay, setShowPay] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [removeError, setRemoveError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [editing, setEditing] = useState(null);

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

  function askDeleteCommittee() {
    setDeleteError('');
    setDeleting(true);
  }

  async function confirmDeleteCommittee() {
    try {
      const res = await fetch(`${API}/committees/${committeeId}/trash`, { method: 'PATCH' });
      const data = await res.json();
      if (!res.ok) {
        setDeleteError(data.error);
        return;
      }
      onDeleted();
    } catch {
      setDeleteError('Could not reach the server. Try again in a moment.');
    }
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
                <div className="head-actions">
          <button className="btn btn-danger-outline" onClick={askDeleteCommittee}>Delete</button>
          <button className="btn" onClick={() => setShowPay(true)}>Record payment</button>
        </div>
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
                <div className="row-actions">
                  <button className="remove-btn edit-btn" onClick={() => setEditing(m)}>Edit</button>
                  <button className="remove-btn" onClick={() => askRemove(m)}>Remove</button>
                </div>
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
            {editing && (
        <EditMemberModal
          committeeId={committeeId}
          member={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            loadMembers();
            setRefreshKey((k) => k + 1);
          }}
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
      {deleting && (
        <ConfirmModal
          title="Delete committee"
          message={`Delete ${committee.name}? It moves to the danger zone on your main page, where you can restore it or delete it permanently.`}
          confirmLabel="Delete"
          error={deleteError}
          onConfirm={confirmDeleteCommittee}
          onCancel={() => setDeleting(false)}
        />
      )}
    </div>
  );
}

export default CommitteePage;