export default function GlassCard({
  as: Element = 'article',
  className = '',
  children,
  ...props
}) {
  return <Element className={`fp-glass ${className}`} {...props}>{children}</Element>;
}
