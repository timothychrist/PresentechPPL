import { C } from '../../core/colors.js';

export default function ProfileRow({ icon: Icon, label, value }) {
  return (
    <div className="row gap12 profile-row">
      <div className="icon-tile"><Icon size={18} color={C.navy} /></div>
      <div className="grow">
        <div className="muted sm">{label}</div>
        <div className="strong">{value}</div>
      </div>
    </div>
  );
}
