// A small colour key in the corner, explaining what blue and red mean.
// It builds a CSS gradient from the same colours the heat layer uses,
// so if you change HEAT_GRADIENT, the legend updates automatically.
export default function Legend({ gradient, maxLabel }) {
  const stops = Object.entries(gradient)
    // Sort by position: JavaScript lists whole-number keys (0, 1) before
    // decimal ones (0.5, 0.65...), which would jumble the colours.
    .sort(([a], [b]) => a - b)
    .map(([position, color]) => `${color} ${position * 100}%`)
    .join(', ');

  return (
    <div className="legend">
      <div className="legend-title">Time spent</div>
      <div className="legend-bar" style={{ background: `linear-gradient(to right, ${stops})` }} />
      <div className="legend-labels">
        <span>1 day</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
}
