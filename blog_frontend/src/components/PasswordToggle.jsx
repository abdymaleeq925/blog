import VisibilityIcon from '@mui/icons-material/esm/Visibility';
import VisibilityOffIcon from '@mui/icons-material/esm/VisibilityOff';

const PasswordToggle = ({ visible, onToggle }) => (
  <button
    className="btn-showpassword"
    type="button"
    onClick={onToggle}
    aria-label={visible ? 'Hide password' : 'Show password'}
    aria-pressed={visible}
    style={{
      background: 'none',
      border: 'none',
      color: 'var(--text-color)',
      cursor: 'pointer',
      display: 'flex',
      padding: 0,
    }}
  >
    {visible ? <VisibilityOffIcon aria-hidden="true" /> : <VisibilityIcon aria-hidden="true" />}
  </button>
);

export default PasswordToggle;
