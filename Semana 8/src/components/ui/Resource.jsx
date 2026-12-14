import Button from './Button.jsx';
export default function Resource({
  resource,
  children
}) {
  if (resource.status === 'idle') return null;
  if (resource.status === 'loading') return <p role="status">Cargando…</p>;
  if (resource.status === 'error') return <div className="fp-error" role="alert">
      <p>{resource.error.message}</p>
      <Button onClick={resource.retry}>Reintentar</Button>
    </div>;
  return children(resource.data);
}
