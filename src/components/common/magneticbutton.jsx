export default function MagneticButton({ children, className = "" }) {
  return <div className={`inline-block ${className}`}>{children}</div>;
}
