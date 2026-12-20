import { useState, useEffect, useRef } from 'react';

function CountUp({ value, duration = 800, format }) {
  const [display, setDisplay] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      from.current = value;
      return;
    }

    const startValue = from.current;
    const start = performance.now();
    let frame;

    function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.round(startValue + (value - startValue) * eased);
      setDisplay(current);
      from.current = current;
      if (t < 1) frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return <>{format ? format(display) : display}</>;
}

export default CountUp;