import Avatar, { AVATARS } from '../ui/Avatar.jsx';

export default function AvatarPicker({ value, onChange, error }) {
  return (
    <fieldset className="field" aria-describedby={error ? 'avatar-err' : undefined}>
      <legend>Profile avatar</legend>
      <div className="avatar-grid" role="radiogroup" aria-label="Profile avatar">
        {AVATARS.map((a) => (
          <label key={a.id} className="avatar-opt">
            <input type="radio" name="avatar" value={a.id} checked={value === a.id} onChange={() => onChange(a.id)} aria-label={a.label} />
            <span className="avatar-opt__face"><Avatar id={a.id} size={40} /></span>
          </label>
        ))}
      </div>
      {error && <p id="avatar-err" className="field__error">{error}</p>}
    </fieldset>
  );
}
