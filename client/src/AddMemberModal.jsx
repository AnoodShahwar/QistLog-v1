import { useState } from 'react';

const API = 'http://localhost:5000/api';

function AddMemberModal({ committeeId, nextTurn, onClose, onAdded }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [turnNumber, setTurnNumber] = useState(nextTurn);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const res = await fetch(`${API}/committees/${committeeId}/members`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone, turnNumber: Number(turnNumber) }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error);
      return;
    }
    onAdded();
  }

  return (
    <div className="backdrop">
      <form className="modal" onSubmit={handleSubmit}>
        <h2>Add member</h2>

        <label>Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} required />

        <label>Phone</label>
        <input value={phone} onChange={(e) => setPhone(e.target.value)} />

        <label>Turn number</label>
        <input type="number" value={turnNumber} onChange={(e) => setTurnNumber(e.target.value)} required />

        {error && <p className="error">{error}</p>}

        <div className="actions">
          <button type="button" className="btn btn-light" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn">Add member</button>
        </div>
      </form>
    </div>
  );
}

export default AddMemberModal;