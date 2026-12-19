import { useCallback, useState } from 'react';
import Header from './components/layout/Header.jsx';
import Footer from './components/layout/Footer.jsx';
import Hero from './components/home/Hero.jsx';
import Explore from './components/home/Explore.jsx';
import Compare from './components/home/Compare.jsx';
import Journal from './components/home/Journal.jsx';
import { JoinBand, JoinModal } from './components/home/Join.jsx';
import { useToast } from './components/ui/Toast.jsx';
import AuthModal from './components/auth/AuthModal.jsx';
import useComingSoon from './hooks/useComingSoon.js';

export default function App() {
  const { push } = useToast();
  const [joinOpen, setJoinOpen] = useState(false);
  const openJoin = useCallback(() => setJoinOpen(true), []);
  const closeJoin = useCallback(() => setJoinOpen(false), []);
  const soon = useComingSoon();

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header onSoon={soon} />
      <main id="main">
        <Hero onJoin={openJoin} />
        <Explore onSoon={soon} />
        <Compare />
        <Journal onSoon={soon} />
        <JoinBand onJoin={openJoin} />
      </main>
      <Footer onSoon={soon} />
      <AuthModal />
      <JoinModal
        open={joinOpen}
        onClose={closeJoin}
        onDone={() => { closeJoin(); push("You're on the list. We will email you when the community opens.", { tone: 'success' }); }}
      />
    </>
  );
}
