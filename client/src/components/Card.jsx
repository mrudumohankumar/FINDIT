import { forwardRef } from 'react';

const Card = forwardRef(({ className = '', children, ...props }, ref) => {
  return (
    <div ref={ref} className={`card ${className}`} {...props}>
      {children}
    </div>
  );
});

Card.displayName = 'Card';
export default Card;

export function CardHeader({ className = '', children }) {
  return <div className={`p-6 border-b border-slate-50 ${className}`}>{children}</div>;
}

export function CardBody({ className = '', children }) {
  return <div className={`p-6 ${className}`}>{children}</div>;
}

export function CardFooter({ className = '', children }) {
  return <div className={`p-6 border-t border-slate-50 bg-slate-50 ${className}`}>{children}</div>;
}
