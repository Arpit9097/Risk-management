export const MetricCard = ({ title, value, subtitle, icon: Icon, trend }) => {
  return (
    <div className="metric-card p-6 rounded-xl border bg-card shadow-sm" data-testid="metric-card">
      <div className="flex items-start justify-between mb-3">
        <div className="p-2 rounded-lg bg-primary/10">
          {Icon && <Icon className="w-5 h-5 text-primary" />}
        </div>
        {trend && (
          <span className={`text-xs font-medium ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {trend > 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div>
        <p className="text-sm text-muted-foreground font-medium mb-1">{title}</p>
        <p className="text-3xl font-bold text-foreground mb-1">{value}</p>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>
    </div>
  );
};

export default MetricCard;