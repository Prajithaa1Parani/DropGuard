// A half-circle gauge drawn with SVG.
// Three coloured bands (Low / Medium / High) and a dot at the predicted probability.

const CENTER = 100;
const RADIUS = 80;

// Turn a probability (0 to 1) into a point on the half circle
function pointAt(p) {
  const angle = Math.PI * (1 - p);
  return {
    x: CENTER + RADIUS * Math.cos(angle),
    y: CENTER - RADIUS * Math.sin(angle),
  };
}

// The SVG path for one band, from probability "from" to "to"
function arc(from, to) {
  const a = pointAt(from);
  const b = pointAt(to);
  return `M ${a.x} ${a.y} A ${RADIUS} ${RADIUS} 0 0 1 ${b.x} ${b.y}`;
}

export default function Gauge({ probability, level }) {
  const dot = pointAt(probability);
  const percent = Math.round(probability * 100);

  return (
    <div className={`gauge ${level.toLowerCase()}`}>
      <svg viewBox="0 0 200 116" role="img" aria-label={`${percent} percent, ${level} risk`}>
        <path className="gauge-band band-low" d={arc(0.0, 0.335)} />
        <path className="gauge-band band-medium" d={arc(0.365, 0.635)} />
        <path className="gauge-band band-high" d={arc(0.665, 1.0)} />
        <circle className="gauge-dot" cx={dot.x} cy={dot.y} r="9" />
      </svg>
      <div className="gauge-value">
        <span className="gauge-number">
          {percent}
          <small>%</small>
        </span>
        <span className="gauge-level">{level} risk</span>
      </div>
    </div>
  );
}
