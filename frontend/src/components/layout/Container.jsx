export default function Container({ children, className = "", maxWidth }) {
  return (
    <div
      style={maxWidth ? { maxWidth } : undefined}
      className={`mx-auto w-full px-4 sm:px-6 lg:px-8 ${className}`}
    >
      {children}
    </div>
  );
}
