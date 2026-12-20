
import { useState, useEffect } from 'react';
const API = 'http://localhost:5000/api';

function RecordPaymentModal({ committeeId, members, memberCount, onClose, onRecorded }) {
  const [memberId, setMemberId] = useState(members[0]?._id || '');
  const [cycleNumber, setCycleNumber] = useState(1);
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
    const [cycles, setCycles] = useState([]);
      const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`${API}/committees/${committeeId}/cycles`)
      .then((res) => res.json())
      .then((data) => {
        setCycles(data);
                const firstOpen = data.find((c) => !c.complete && c.started);
        if (firstOpen) setCycleNumber(firstOpen.cycle);
      });
  }, [committeeId]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);

    const res = await fetch(`${API}/committees/${committeeId}/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        member: memberId,
        cycleNumber: Number(cycleNumber),
        amount: Number(amount),
      }),
    });
    const data = await res.json();

    if (!res.ok) {
            setError(data.error);
      setSaving(false);
      return;
    }
    onRecorded();
  }

  return (
    <div className="backdrop">
      <form className="modal" onSubmit={handleSubmit}>
        <h2>Record payment</h2>

        {members.length === 0 && <p className="muted">Add a member first.</p>}

        <label>Who paid?</label>
        <select value={memberId} onChange={(e) => setMemberId(e.target.value)} required>
          {members.map((m) => (
            <option key={m._id} value={m._id}>{m.name}</option>
          ))}
        </select>

        <label>Cycle number</label>
                        <select value={cycleNumber} onChange={(e) => setCycleNumber(e.target.value)}>
          {cycles.map((c) => (
                        <option key={c.cycle} value={c.cycle} disabled={c.complete || !c.started}>
              Cycle {c.cycle} · {new Date(c.start).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
              {c.complete ? ' · done' : !c.started ? ' · not open yet' : ''}
            </option>
          ))}
        </select>

        <label>Amount (PKR)</label>
        <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required />

        {error && <p className="error">{error}</p>}

        <div className="actions">
          <button type="button" className="btn btn-light" onClick={onClose}>Cancel</button>
                    <button type="submit" className="btn" disabled={saving}>{saving ? 'Saving...' : 'Save payment'}</button>
        </div>
      </form>
    </div>
  );
}

export default RecordPaymentModal;