import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { TextField } from '@mui/material';

import { useLoginMutation } from '../services/authApi';
import { logIn } from '../redux/authActions';
import PasswordToggle from './PasswordToggle';

/** Where to go after a successful login: the page that asked for it, the previous page, or home. */
export const useReturnAfterAuth = () => {
  const navigate = useNavigate();
  const location = useLocation();
  return () => {
    if (location.state?.from) return navigate(location.state.from, { replace: true });
    if (window.history.state?.idx > 0) return navigate(-1);
    return navigate('/', { replace: true });
  };
};

const Login = ({ setFormType }) => {
  const [login, { isLoading }] = useLoginMutation();
  const dispatch = useDispatch();
  const returnAfterAuth = useReturnAfterAuth();
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, setError, formState: { errors } } = useForm({
    defaultValues: { email: '', password: '' },
    mode: 'onTouched',
  });

  const onSubmit = async (vals) => {
    try {
      const response = await login(vals).unwrap();
      dispatch(logIn(response));
      returnAfterAuth();
    } catch (err) {
      setError('root.serverError', {
        type: 'server',
        message: err?.data?.message || err?.data?.errors?.[0]?.msg || 'Could not log in. Please try again.',
      });
    }
  };

  return (
    <>
      <h1 id="login-title">Log In</h1>
      <form aria-labelledby="login-title" className='login-form form-col' onSubmit={handleSubmit(onSubmit)} noValidate>
        <TextField
          label='E-Mail'
          className='field'
          type='email'
          autoComplete='email'
          error={Boolean(errors.email)}
          helperText={errors.email?.message}
          {...register('email', {
            required: 'Email is required',
            pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid e-mail' },
          })}
        />
        <div className='password'>
          <TextField
            label='Password'
            className='field'
            type={showPassword ? 'text' : 'password'}
            autoComplete='current-password'
            error={Boolean(errors.password)}
            helperText={errors.password?.message}
            {...register('password', { required: 'Password is required' })}
            InputProps={{
              endAdornment: <PasswordToggle visible={showPassword} onToggle={() => setShowPassword((prev) => !prev)} />,
            }}
          />
        </div>
        {errors.root?.serverError && (
          <div className="login-error-message" role="alert">
            {errors.root.serverError.message}
          </div>
        )}
        <button className="action-btn-yellow" type="submit" disabled={isLoading}>
          {isLoading ? 'Logging in...' : 'Log In'}
        </button>
      </form>
      <p className='sign-up-button'>
        Don't have an account?
        <button type='button' className='switch-form' onClick={() => setFormType('register')}>Sign up</button>
      </p>
    </>
  );
};

export default Login;
