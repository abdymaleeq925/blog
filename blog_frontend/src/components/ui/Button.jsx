import './button.scss';

/**
 * Shared button. Icon-only buttons must pass `ariaLabel`.
 */
export const Button = ({
  onClick,
  btnName = '',
  btnIcon = null,
  isYellow = false,
  className = '',
  type = 'button',
  ariaLabel,
  ariaPressed,
  disabled = false,
}) => {
  const baseClass = isYellow ? 'action-btn-yellow' : 'action-btn';
  const finalClass = `${baseClass} ${className}`.trim();

  return (
    <button
      type={type}
      onClick={onClick}
      className={finalClass}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
      disabled={disabled}
    >
      {btnName} {btnIcon && <img src={btnIcon} alt="" aria-hidden="true" />}
    </button>
  );
};
