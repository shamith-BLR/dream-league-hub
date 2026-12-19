import Spinner from './Spinner.jsx';

export default function Button({ as: Tag = 'button', variant = 'primary', size = 'md', className = '', loading = false, children, ...rest }) {
  const props = Tag === 'button' ? { type: 'button', ...rest } : rest;
  if (Tag === 'button' && loading) { props.disabled = true; props['aria-busy'] = true; }
  return (
    <Tag className={`btn btn--${variant} btn--${size} ${loading ? 'is-loading' : ''} ${className}`.trim()} {...props}>
      {loading && <Spinner />}
      {children}
    </Tag>
  );
}
