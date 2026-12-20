import { useState } from 'react';

function MessageModal({ data, targetPot, formatMoney, onClose }) {
  const owing = data.members.filter((m) => m.status !== 'paid');
  const complete = data.totalCollected >= targetPot;

  const [type, setType] = useState(owing.length > 0 ? 'reminder' : 'complete');
  const [who, setWho] = useState(owing[0]?.turnNumber || '');
  const [copied, setCopied] = useState(false);

  let text = '';
  if (type === 'reminder') {
    const m = owing.find((x) => x.turnNumber === Number(who));
    if (m) {
      text = `Hi ${m.member}, you still owe ${formatMoney(m.owed)} for Cycle ${data.cycle} of ${data.committee}. Please send it when you can. Thank you!`;
    }
  } else if (complete) {
    text = `Cycle ${data.cycle} of ${data.committee} is fully collected (${formatMoney(data.totalCollected)}). ${data.payoutTo || 'The next member'} receives the pot this cycle.`;
  }

  function copy() {
    navigator.clipboard.writeText(text);
    setCopied(true);
  }

  return (
    <div className="backdrop">
      <div className="modal">
        <h2>Generate message</h2>

        <label>Message type</label>
        <select
          value={type}
          onChange={(e) => { setType(e.target.value); setCopied(false); }}
        >
          <option value="reminder" disabled={owing.length === 0}>Reminder for one person</option>
          <option value="complete" disabled={!complete}>Cycle complete</option>
        </select>

        {type === 'reminder' && owing.length > 0 && (
          <>
            <label>Who?</label>
            <select value={who} onChange={(e) => { setWho(e.target.value); setCopied(false); }}>
              {owing.map((m) => (
                <option key={m.turnNumber} value={m.turnNumber}>
                  {m.member} · owes {formatMoney(m.owed)}
                </option>
              ))}
            </select>
          </>
        )}

        <label>Preview</label>
        <p className="preview">{text || 'Nothing to send for this cycle yet.'}</p>

        <div className="actions">
          <button type="button" className="btn btn-light" onClick={onClose}>Close</button>
          {text && (
            <a
              className="btn btn-light"
              href={`https://wa.me/?text=${encodeURIComponent(text)}`}
              target="_blank"
              rel="noreferrer"
            >
              Open WhatsApp
            </a>
          )}
          <button type="button" className="btn" onClick={copy} disabled={!text}>
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default MessageModal;