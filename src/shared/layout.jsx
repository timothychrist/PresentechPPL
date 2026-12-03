import { C } from '../core/colors.js';

export const Gap = ({ h = 0, w = 0 }) => <div style={{ height: h, width: w, flexShrink: 0 }} />;

// Padanan Divider(height: h): garis 1px di tengah ruang setinggi h.
export const Divider = ({ h = 16 }) => (
  <div style={{ height: h, display: 'flex', alignItems: 'center' }}>
    <div style={{ height: 1, width: '100%', background: C.line }} />
  </div>
);
