import { useEffect, useRef, useState } from 'react';
import { Toast } from 'primereact/toast';
import Header from './components/Header';
import Hero from './components/Hero';
import Chat from './components/Chat';
import Finder from './components/Finder';
import Tools from './components/Tools';
import { HowItWorks, Trust, Faq } from './components/Info';
import Footer from './components/Footer';
import FormDialog from './components/FormDialog';
import { FORMS } from './data/forms';

// App owns the three things many sections share: the open dialog, the signed-in user and the hero question.
export default function App() {
  const [dialog, setDialog] = useState(null); // { key: 'contact' | 'login' | 'loan' | ..., initial: {...} }
  const [user, setUser] = useState(null); // lives in memory only; refreshing the page signs out
  const [ask, setAsk] = useState(null);
  const toast = useRef(null);
  const opener = useRef(null); // the button that opened the dialog, so focus can return to it

  const [signup, setSignup] = useState(location.hash === '#signup');
  const [signupEmail, setSignupEmail] = useState('');
  useEffect(() => {
    const sync = () => setSignup(location.hash === '#signup');
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  const startSignup = (email) => {
    setSignupEmail(email);
    setDialog(null);
    location.hash = 'signup';
  };
  const open = (key, initial = {}) => {
    opener.current = document.activeElement;
    setDialog({ key, initial });
  };
  const close = () => {
    setDialog(null);
    opener.current?.focus();
  };

  const handleLogin = ({ name }) => {
    setUser(name);
    close();
    toast.current.show({ severity: 'success', summary: 'Signed in', detail: `Welcome back, ${name}.`, life: 4000 });
  };

  // Hero question: remember it (the Chat section sends it) and scroll to the chat.
  const handleAsk = (text) => {
    setAsk({ text, id: Date.now() });
    document.getElementById('chat').scrollIntoView();
  };

  return (
    <>
      <Toast ref={toast} />
      {signup ? <FormDialog standalone form={FORMS.signup} initial={{ email: signupEmail }}
        onHide={() => { location.hash = 'top'; }} onDone={({ name }) => {
          setUser(name); setSignupEmail(''); location.hash = 'top';
          toast.current.show({ severity: 'success', summary: 'Account created', detail: 'You are signed in.' });
        }} /> : <>
      <Header user={user} onOpen={open} onLogout={() => setUser(null)} />
      <main>
        <Hero onAsk={handleAsk} />
        <Chat ask={ask} />
        <Tools />
        <Finder onOpen={open} />
        <Trust />
        <Faq />
      </main>
      <Footer onOpen={open} />
      </>}
      {dialog?.key === 'how' && <HowItWorks onHide={close} />}
      {dialog && dialog.key !== 'how' && <FormDialog key={dialog.key} form={FORMS[dialog.key]} initial={dialog.initial} onHide={close} onSignup={startSignup} onDone={handleLogin} />}
    </>
  );
}
