import Logo from './Logo';

function Loading({ text = 'Loading...' }) {
  return (
    <div className="loading">
      <div className="loading-logo"><Logo size={48} /></div>
      <p className="muted">{text}</p>
    </div>
  );
}

export default Loading;