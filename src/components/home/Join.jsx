import { useState } from 'react';
import Button from '../ui/Button.jsx';
import Modal from '../ui/Modal.jsx';
import { INTERESTS } from '../../data/home.js';

export function JoinBand({ onJoin }) {
  return (
    <section className="join-band section--light" aria-labelledby="join-title">
      <div className="container">
        <div className="join-card on-dark">
          <span className="eyebrow">Community</span>
          <h2 id="join-title">Learn alongside other managers</h2>
          <p className="section__intro">Be first to know when the community opens. Pick the topics you care about and we will keep you posted.</p>
          <Button size="lg" onClick={onJoin}>Join the community</Button>
        </div>
      </div>
    </section>
  );
}

export function JoinModal({ open, onClose, onDone }) {
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get('email') || '').trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Enter an email address like name@example.com.');
      return;
    }
    // Front-end only for now. Connect this to your mailing-list or API endpoint here.
    setError('');
    onDone({ email, interests: data.getAll('interest') });
  };

  return (
    <Modal open={open} onClose={onClose} title="Join the community">
      <form onSubmit={submit} noValidate style={{ display: 'grid', gap: 'var(--s-4)' }}>
        <div className="field">
          <label htmlFor="join-email">Email address</label>
          <input id="join-email" name="email" type="email" className="input" autoComplete="email" aria-invalid={!!error} aria-describedby={error ? 'join-error' : undefined} />
          {error && <p id="join-error" className="field__error">{error}</p>}
        </div>
        <fieldset className="field">
          <legend>What do you want to learn about?</legend>
          <div className="checks">
            {INTERESTS.map((i) => (
              <label key={i} className="check"><input type="checkbox" name="interest" value={i} /><span>{i}</span></label>
            ))}
          </div>
        </fieldset>
        <Button type="submit" size="lg">Join the community</Button>
      </form>
    </Modal>
  );
}
