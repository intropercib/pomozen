export function GroupedCard({ children, className = '' }) {
  return <view className={`grouped-card ${className}`}>{children}</view>;
}

export function CardDivider() {
  return <view className="row-divider" />;
}
