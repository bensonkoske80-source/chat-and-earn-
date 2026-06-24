export default function Card({ children, className = '', ...props }) {
  return (
    <div className={`bg-white rounded-xl border border-gray-200 p-6 ${className}`} {...props}>
      {children}
    </div>
  );
}
