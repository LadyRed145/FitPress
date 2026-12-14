export default function Button({
  variant = 'primary',
  className = '',
  children,
  ...props
}) {
  return <button type="button" className={`fp-button fp-button--${variant} ${className}`} {...props}>{children}</button>;
}
