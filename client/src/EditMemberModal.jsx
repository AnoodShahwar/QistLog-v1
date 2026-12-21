import { useState } from 'react';
import { API } from './api';

function EditMemberModal({ committeeId, member, onClose, onSaved }) {
  const [name, setName] = useState(member.name);
  const [phone, setPhone] = useState(member.phone || '');
  const [turnNumber, setTurnNumber] = useState(member.turnNumber);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const res = await fetch(`${API}/committees/${committeeId}/members/${member._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, turnNumber: Number(turnNumber) }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error);
        setSaving(false);
        return;
      }
      onSaved();
    } catch {
      setError('Could not reach the server. Try again in a moment.');
      setSaving(false);
    }
  }

  return (
    <div className="backdrop">
      <form className="modal" onSubmit={handleSubmit}>
        <h2>Edit member</h2>

        <label>Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} autoFocus required />

        <label>Phone</label>
        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />

        <label>Turn number</label>
        <input type="number" min="1" value={turnNumber} onChange={(e) => setTurnNumber(e.target.value)} required />
        <p className="muted small hint">If another member has this turn, you swap turns with them. Turns of cycles that already started can't change.</p>

        {error && <p className="error">{error}</p>}

        <div className="actions">
          <button type="button" className="btn btn-light" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn" disabled={saving}>
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditMemberModal;