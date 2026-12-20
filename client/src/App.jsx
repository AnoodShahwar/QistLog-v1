import { useState, useEffect } from 'react';
import './App.css';
import CreateCommitteeModal from './CreateCommitteeModal';
import CommitteePage from './CommitteePage';
import Logo from './Logo';

const API = 'http://localhost:5000/api';

function formatMoney(amount) {
  return `PKR ${Number(amount).toLocaleString('en-US')}`;
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function App() {
  const [committees, setCommittees] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  function loadCommittees() {
    fetch(`${API}/committees`)
      .then((res) => res.json())
      .then((data) => setCommittees(data));
  }

  useEffect(() => {
    loadCommittees();
  }, []);

  function handleCreated() {
    setShowCreate(false);
    loadCommittees();
  }

  if (selectedId) {
    return (
      <div className="page">
        <CommitteePage committeeId={selectedId} onBack={() => setSelectedId(null)} />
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

      {showCreate && (
        <CreateCommitteeModal onClose={() => setShowCreate(false)} onCreated={handleCreated} />
      )}
    </div>
  );
}

export default App;