import { useState, useEffect } from 'react';
import './App.css';
import CreateCommitteeModal from './CreateCommitteeModal';

const API = 'http://localhost:5000/api';

function formatMoney(amount) {
  return `PKR ${Number(amount).toLocaleString('en-US')}`;
}

function App() {
  const [committees, setCommittees] = useState([]);
  const [showCreate, setShowCreate] = useState(false);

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

  return (
    <div className="page">
      <h1>QistLog</h1>
      <div className="row">
        <h2>Your committees</h2>
        <button className="btn" onClick={() => setShowCreate(true)}>New committee</button>
      </div>

      {committees.map((c) => (
        <div className="card" key={c._id}>
          <h3>{c.name}</h3>
          <p className="muted">
            {formatMoney(c.amount)} · {c.cycleType} · {c.memberCount} members
          </p>
        </div>
      ))}

      {showCreate && (
        <CreateCommitteeModal onClose={() => setShowCreate(false)} onCreated={handleCreated} />
      )}
    </div>
  );
}

export default App;