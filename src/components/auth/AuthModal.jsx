import { AnimatePresence, motion } from 'framer-motion';
import Modal from '../ui/Modal.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import AuthNotice from './AuthNotice.jsx';
import LoginForm from './LoginForm.jsx';
import SignupForm from './SignupForm.jsx';
import ForgotForm from './ForgotForm.jsx';

const VIEWS = {
  login: { title: 'Log in', Form: LoginForm },
  signup: { title: 'Create your account', Form: SignupForm },
  forgot: { title: 'Reset your password', Form: ForgotForm },
};

export default function AuthModal() {
  const { view, closeAuth, available } = useAuth();
  const current = VIEWS[view];
  const Form = current?.Form;
  return (
    <Modal open={!!view} onClose={closeAuth} title={current?.title || ''}>
      {!available && <AuthNotice />}
      <AnimatePresence mode="wait" initial={false}>
        {Form && (
          <motion.div key={view} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -14 }} transition={{ duration: 0.16 }}>
            <Form />
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
}
