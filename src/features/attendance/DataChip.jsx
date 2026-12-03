import { C } from '../../core/colors.js';

export default function DataChip({ label, value, greenText = false }) {
  return (
    <div className="data-chip">
      <div className="xs muted">{label}</div>
      <div className="strong" style={{ color: greenText ? C.green : C.ink }}>{value}</div>
    </div>
  );
}
