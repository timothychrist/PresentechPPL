import { C } from '../core/colors.js';

// Input dengan ikon prefix & suffix opsional; bisa multiline.
export default function TextInput({ icon: Icon, suffix, multiline, rows = 3, ...props }) {
  const Tag = multiline ? 'textarea' : 'input';
  return (
    <div className="input-wrap">
      {Icon && <Icon size={18} color={C.muted} className="input-prefix" />}
      <Tag
        className={`input ${Icon ? 'has-prefix' : ''} ${suffix ? 'has-suffix' : ''}`}
        rows={multiline ? rows : undefined}
        {...props}
      />
      {suffix && <div className="input-suffix">{suffix}</div>}
    </div>
  );
}
