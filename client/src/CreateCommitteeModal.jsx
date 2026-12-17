import { useState } from 'react';

const API = 'http://localhost:5000/api';

function CreateCommitteeModal({ onClose, onCreated }) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [cycleType, setCycleType] = useState('monthly');
  const [startDate, setStartDate] = useState('');
  const [memberCount, setMemberCount] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const res = await fetch(`${API}/committees`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        amount: Number(amount),
        cycleType,
        startDate,
        memberCount: Number(memberCount),
      }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error);
      return;
    }
    onCreated();
  }

  return (
    <div className="backdrop">
      <form className="modal" onSubmit={handleSubmit}>
        <h2>New committee</h2>

        <label>Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} required />

        <label>Amount per member (PKR)</label>
        <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required />

        <label>Cycle</label>
        <select value={cycleType} onChange={(e) => setCycleType(e.target.value)}>
          <option value="monthly">Monthly</option>
          <option value="weekly">Weekly</option>
        </select>

        <label>Start date</label>
        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />

        <label>Number of members</label>
        <input type="number" value={memberCount} onChange={(e) => setMemberCount(e.target.value)} required />

        {error && <p className="error">{error}</p>}

        <div className="actions">
          <button type="button" className="btn btn-light" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn">Create committee</button>
        </div>
      </form>
    </div>
  );
}

export default CreateCommitteeModal;