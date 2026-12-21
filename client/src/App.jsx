import { useState, useEffect } from 'react';
import './App.css';
import CreateCommitteeModal from './CreateCommitteeModal';
import CommitteePage from './CommitteePage';
import ConfirmModal from './ConfirmModal';
import Loading from './Loading';
import Logo from './Logo';

import { API } from './api';

function formatMoney(amount) {
  return `PKR ${Number(amount).toLocaleString('en-US')}`;
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function App() {
  const [committees, setCommittees] = useState([]);
  const [deleted, setDeleted] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [purging, setPurging] = useState(null);
  const [purgeError, setPurgeError] = useState('');

  function loadCommittees() {
    setLoadError(false);
    Promise.all([
      fetch(`${API}/committees`).then((res) => {
        if (!res.ok) throw new Error('Request failed');
        return res.json();
      }),
      fetch(`${API}/committees/deleted`).then((res) => {
        if (!res.ok) throw new Error('Request failed');
        return res.json();
      }),
    ])
      .then(([active, trashed]) => {
        setCommittees(active);
        setDeleted(trashed);
        setLoaded(true);
      })
      .catch(() => {
        setLoadError(true);
        setLoaded(true);
      });
  }

  useEffect(() => {
    loadCommittees();
  }, []);

  function handleCreated() {
    setShowCreate(false);
    loadCommittees();
  }

  async function restore(c) {
    await fetch(`${API}/committees/${c._id}/restore`, { method: 'PATCH' });
    loadCommittees();
  }

  function askPurge(c) {
    setPurgeError('');
    setPurging(c);
  }

  async function confirmPurge() {
    try {
      const res = await fetch(`${API}/committees/${purging._id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        setPurgeError(data.error);
        return;
      }
      setPurging(null);
      loadCommittees();
    } catch {
      setPurgeError('Could not reach the server. Try again in a moment.');
    }
  }

  if (selectedId) {
    return (
      <div className="page">
        <CommitteePage
          committeeId={selectedId}
          onBack={() => setSelectedId(null)}
          onDeleted={() => { setSelectedId(null); loadCommittees(); }}
        />
      </div>
    );
  }

  return (
    <div className="page">
      <div className="app-header">
        <div className="brand">
          <Logo size={40} />
          <h1>QistLog</h1>
        </div>
        <button className="btn" onClick={() => setShowCreate(true)}>New committee</button>
      </div>
      <p className="muted tagline">Every kameti, every installment, in one place.</p>

      <h2 className="section-title">Your committees</h2>

      {!loaded && <Loading />}

      {loaded && loadError && (
        <div className="card empty">
          <h3>Could not load your committees</h3>
          <p className="muted">The server may be off or still waking up. Check that it is running, then try again.</p>
                    <button className="btn" onClick={() => { setLoaded(false); loadCommittees(); }}>Try again</button>
        </div>
      )}

      {loaded && !loadError && committees.length === 0 && (
        <div className="card empty">
          <Logo size={64} />
          <h3>No committees yet</h3>
          <p className="muted">Create your first kameti and add its members. QistLog keeps track of who has paid.</p>
          <button className="btn" onClick={() => setShowCreate(true)}>Create your first committee</button>
        </div>
      )}

      {loaded && !loadError && committees.length > 0 && (
        <div className="committee-grid">
          {committees.map((c) => (
            <div className="card clickable committee-card" key={c._id} onClick={() => setSelectedId(c._id)}>
              <div className="cc-top">
                <div className="cc-title">
                  <h3>{c.name}</h3>
                  <p className="muted small">
                    {new Date(c.startDate) > new Date() ? 'Starts' : 'Started'} {formatDate(c.startDate)}
                  </p>
                </div>
                <span className="arrow">→</span>
              </div>
              <div>
                <span className="chip">{formatMoney(c.amount)}</span>
                <span className="chip">{c.cycleType}</span>
                <span className="chip">{c.memberCount} members</span>
              </div>
              <div className="cc-pot">
                <span>Pot per cycle</span>
                <span className="cc-pot-amount">{formatMoney(c.amount * c.memberCount)}</span>
              </div>
            </div>
          ))}

          <div className="new-card" onClick={() => setShowCreate(true)}>
            <span className="plus">+</span>
            <p>Start a new committee</p>
          </div>
        </div>
      )}

      {loaded && !loadError && deleted.length > 0 && (
        <div className="trash-section">
          <h2>Danger zone</h2>
          <p className="muted small trash-note">Deleted committees. Restore them, or delete them permanently.</p>
          {deleted.map((c) => (
            <div className="card trash-row" key={c._id}>
              <div>
                <h3>{c.name}</h3>
                <p className="muted small">Deleted {formatDate(c.deletedAt)}</p>
              </div>
              <div className="trash-actions">
                <button className="btn btn-light" onClick={() => restore(c)}>Restore</button>
                <button className="btn btn-danger" onClick={() => askPurge(c)}>Delete permanently</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <CreateCommitteeModal onClose={() => setShowCreate(false)} onCreated={handleCreated} />
      )}

      {purging && (
        <ConfirmModal
          title="Delete permanently"
          message={`Permanently delete ${purging.name}? Its members and all payments are erased and this can't be undone.`}
          confirmLabel="Delete permanently"
          error={purgeError}
          onConfirm={confirmPurge}
          onCancel={() => setPurging(null)}
        />
      )}
    </div>
  );
}

export default App;