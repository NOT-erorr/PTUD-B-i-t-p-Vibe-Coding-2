export default function FormInput({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  required = false,
  error,
  min,
  max,
  step,
  disabled = false,
}) {
  return (
    <label className="field">
      {label ? <span className="field__label">{label}</span> : null}
      <input
        className={`field__control ${error ? 'field__control--error' : ''}`}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
      />
      {error ? <span className="field__error">{error}</span> : null}
    </label>
  )
}

