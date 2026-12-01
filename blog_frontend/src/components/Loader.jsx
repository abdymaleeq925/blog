
const Loader = ({ label = 'Loading…' }) => (
  <div className="loading-state" role="status" aria-live="polite">
    {label}
  </div>
);

export default Loader;
