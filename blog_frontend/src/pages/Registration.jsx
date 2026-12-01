import { useState } from 'react';

import Login from '../components/Login';
import Register from '../components/Register';
import Seo from '../components/Seo';

const Registration = () => {
  const [form, setForm] = useState('login');

  return (
    <div className="forms">
      <Seo title={form === 'login' ? 'Log In' : 'Create an account'} noindex />
      <div className="form">
        {form === 'login' ? <Login setFormType={setForm} /> : <Register setFormType={setForm} />}
      </div>
    </div>
  );
};

export default Registration;
