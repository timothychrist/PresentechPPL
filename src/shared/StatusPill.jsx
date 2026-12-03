import { C } from '../core/colors.js';

export default function StatusPill({ text, color, dot = true }) {
  const tone = color === C.orange ? 'amber' : 'teal';
  return <span className={`pill ${tone}`}>{dot && '• '}{text}</span>;
}
