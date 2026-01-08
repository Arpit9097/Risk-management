import { Shield, AlertTriangle, AlertCircle } from "lucide-react";

export const RiskBadge = ({ category, score }) => {
  const configs = {
    Low: {
      icon: Shield,
      className: "risk-low",
      text: "Low Risk"
    },
    Medium: {
      icon: AlertTriangle,
      className: "risk-medium",
      text: "Medium Risk"
    },
    High: {
      icon: AlertCircle,
      className: "risk-high",
      text: "High Risk"
    }
  };
  
  const config = configs[category] || configs.Low;
  const Icon = config.icon;
  
  return (
    <div className={`risk-badge ${config.className}`} data-testid="risk-badge">
      <Icon className="w-3.5 h-3.5" />
      <span>{config.text}</span>
      {score !== undefined && <span className="ml-1">({score})</span>}
    </div>
  );
};

export default RiskBadge;