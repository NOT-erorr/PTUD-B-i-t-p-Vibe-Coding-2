export default function Button({
  type = 'button',
  variant = 'primary',
  className = '',
  disabled = false,
  children,
  ...props
}) {
  const variantClass =
    variant === 'danger'
      ? 'btn btn--danger'
      : variant === 'secondary'
        ? 'btn btn--secondary'
        : variant === 'ghost'
          ? 'btn btn--ghost'
          : 'btn btn--primary'

  return (
    <button
      type={type}
      className={`${variantClass} ${className}`.trim()}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  )
}

