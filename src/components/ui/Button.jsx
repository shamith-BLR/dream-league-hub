export default function Button({ as: Tag = 'button', variant = 'primary', size = 'md', className = '', children, ...rest }) {
  const props = Tag === 'button' ? { type: 'button', ...rest } : rest;
  return (
    <Tag className={`btn btn--${variant} btn--${size} ${className}`.trim()} {...props}>
      {children}
    </Tag>
  );
}
