import { useState } from 'react';

const API = 'http://localhost:5000/api';

function CreateCommitteeModal({ onClose, onCreated }) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [cycleType, setCycleType] = useState('monthly');
  const [startDate, setStartDate] = useState('');
  const [memberCount, setMemberCount] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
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
        setSaving(false);
        return;
      }
      onCreated();
    } catch {
      setError('Could not reach the server. Try again in a moment.');
      setSaving(false);
    }
  }

  return (
    <div className="backdrop">
      <form className="modal" onSubmit={handleSubmit}>
        <h2>New committee</h2>

        <label>Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Office Committee"
          autoFocus
          required
        />

        <label>Amount per member (PKR)</label>
        <input
          type="number"
          min="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="e.g. 10000"
          required
        />

        <label>Cycle</label>
        <select value={cycleType} onChange={(e) => setCycleType(e.target.value)}>
          <option value="monthly">Monthly</option>
          <option value="weekly">Weekly</option>
        </select>

        <label>Start date</label>
        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />

        <label>Number of members</label>
        <input
          type="number"
          min="2"
          value={memberCount}
          onChange={(e) => setMemberCount(e.target.value)}
          placeholder="e.g. 5"
          required
        />

        {error && <p className="error">{error}</p>}

        <div className="actions">
          <button type="button" className="btn btn-light" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn" disabled={saving}>
            {saving ? 'Saving...' : 'Create committee'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateCommitteeModal;