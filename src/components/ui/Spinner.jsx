export default function Spinner({ size = '1em' }) {
  return <span className="spinner" style={{ width: size, height: size }} aria-hidden="true" />;
}
