// A small colour key in the corner, explaining what blue and red mean.
// It builds a CSS gradient from the same colours the heat layer uses,
// so if you change HEAT_GRADIENT, the legend updates automatically.
export default function Legend({ gradient }) {
  const stops = Object.entries(gradient)
    .map(([position, color]) => `${color} ${position * 100}%`)
    .join(', ');

  return (
    <div className="legend">
      <div className="legend-title">Time spent</div>
      <div className="legend-bar" style={{ background: `linear-gradient(to right, ${stops})` }} />
      <div className="legend-labels">
        <span>Less</span>
        <span>Most</span>
      </div>
    </div>
  );
}
