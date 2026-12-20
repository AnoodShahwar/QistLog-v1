import { useState } from 'react';

const API = 'http://localhost:5000/api';

function AddMemberModal({ committeeId, nextTurn, onClose, onAdded }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [turnNumber, setTurnNumber] = useState(nextTurn);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const res = await fetch(`${API}/committees/${committeeId}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, turnNumber: Number(turnNumber) }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error);
        setSaving(false);
        return;
      }
      onAdded();
    } catch {
      setError('Could not reach the server. Try again in a moment.');
      setSaving(false);
    }
  }

  return (
    <div className="backdrop">
      <form className="modal" onSubmit={handleSubmit}>
        <h2>Add member</h2>

        <label>Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ayesha" autoFocus required />

        <label>Phone</label>
        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 0300-1234567" />

        <label>Turn number</label>
        <input type="number" min="1" value={turnNumber} onChange={(e) => setTurnNumber(e.target.value)} required />

        {error && <p className="error">{error}</p>}

        <div className="actions">
          <button type="button" className="btn btn-light" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn" disabled={saving}>
            {saving ? 'Saving...' : 'Add member'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddMemberModal;