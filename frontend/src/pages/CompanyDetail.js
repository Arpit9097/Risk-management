import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { ArrowLeft, Building2, TrendingUp, DollarSign, Percent, Activity, AlertTriangle } from "lucide-react";
import RiskBadge from "@/components/RiskBadge";
import MetricCard from "@/components/MetricCard";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CompanyDetail = () => {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [risk, setRisk] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    fetchCompanyDetails();
  }, [id]);
  
  const fetchCompanyDetails = async () => {
    try {
      setLoading(true);
      const [companyRes, riskRes] = await Promise.all([
        axios.get(`${API}/companies/${id}`),
        axios.get(`${API}/risk-analysis/${id}`).catch(() => null)
      ]);
      
      setCompany(companyRes.data);
      if (riskRes) {
        setRisk(riskRes.data);
      }
    } catch (error) {
      console.error("Error fetching company details:", error);
      toast.error("Failed to load company details");
    } finally {
      setLoading(false);
    }
  };
  
  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  if (!company) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">Company not found</p>
        <Link to="/companies" className="text-primary hover:underline">Back to Companies</Link>
      </div>
    );
  }
  
  return (
    <div className="space-y-8 animate-in" data-testid="company-detail">
      {/* Back Button */}
      <Link
        to="/companies"
        data-testid="back-button"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Companies
      </Link>
      
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground">{company.name}</h1>
            {risk && <RiskBadge category={risk.risk_category} score={risk.risk_score} />}
          </div>
          <div className="flex items-center gap-4 text-muted-foreground">
            <span className="font-mono font-semibold">{company.ticker}</span>
            <span>•</span>
            <span>{company.sector}</span>
          </div>
        </div>
      </div>
      
      {/* Financial Metrics */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">Financial Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Revenue"
            value={`$${company.revenue.toFixed(1)}M`}
            icon={DollarSign}
          />
          <MetricCard
            title="Profit"
            value={`$${company.profit.toFixed(1)}M`}
            icon={TrendingUp}
          />
          <MetricCard
            title="Growth Rate"
            value={`${company.growth_rate.toFixed(1)}%`}
            icon={Percent}
          />
          <MetricCard
            title="Health Score"
            value={risk ? risk.health_score.toFixed(1) : "N/A"}
            subtitle="Out of 100"
            icon={Activity}
          />
        </div>
      </div>
      
      {/* Balance Sheet */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">Balance Sheet</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl border bg-card shadow-sm">
            <p className="text-sm text-muted-foreground mb-1">Total Debt</p>
            <p className="text-2xl font-bold text-foreground">${company.debt.toFixed(1)}M</p>
          </div>
          <div className="p-6 rounded-xl border bg-card shadow-sm">
            <p className="text-sm text-muted-foreground mb-1">Equity</p>
            <p className="text-2xl font-bold text-foreground">${company.equity.toFixed(1)}M</p>
          </div>
          <div className="p-6 rounded-xl border bg-card shadow-sm">
            <p className="text-sm text-muted-foreground mb-1">Cash Flow</p>
            <p className="text-2xl font-bold text-foreground">${company.cash_flow.toFixed(1)}M</p>
          </div>
        </div>
      </div>
      
      {/* Risk Analysis */}
      {risk && (
        <>
          <div>
            <h2 className="text-2xl font-semibold mb-4">Risk Metrics</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
              <div className="p-6 rounded-xl border bg-card shadow-sm">
                <p className="text-sm text-muted-foreground mb-1">Debt/Equity</p>
                <p className="text-2xl font-bold text-foreground">{risk.metrics.debt_to_equity}</p>
              </div>
              <div className="p-6 rounded-xl border bg-card shadow-sm">
                <p className="text-sm text-muted-foreground mb-1">Profit Margin</p>
                <p className="text-2xl font-bold text-foreground">{risk.metrics.profit_margin}%</p>
              </div>
              <div className="p-6 rounded-xl border bg-card shadow-sm">
                <p className="text-sm text-muted-foreground mb-1">ROE</p>
                <p className="text-2xl font-bold text-foreground">{risk.metrics.roe}%</p>
              </div>
              <div className="p-6 rounded-xl border bg-card shadow-sm">
                <p className="text-sm text-muted-foreground mb-1">Current Ratio</p>
                <p className="text-2xl font-bold text-foreground">{risk.metrics.current_ratio}</p>
              </div>
              <div className="p-6 rounded-xl border bg-card shadow-sm">
                <p className="text-sm text-muted-foreground mb-1">Debt/Revenue</p>
                <p className="text-2xl font-bold text-foreground">{risk.metrics.debt_to_revenue}</p>
              </div>
            </div>
          </div>
          
          {/* Insights */}
          <div>
            <h2 className="text-2xl font-semibold mb-4">Key Insights</h2>
            <div className="space-y-3">
              {risk.insights.map((insight, index) => (
                <div key={index} className="p-4 rounded-lg border bg-secondary/30" data-testid={`insight-${index}`}>
                  <p className="text-foreground">{insight}</p>
                </div>
              ))}
            </div>
          </div>
          
          {/* Risk Flags */}
          <div>
            <h2 className="text-2xl font-semibold mb-4">Risk Flags</h2>
            <div className="space-y-3">
              {risk.flags.map((flag, index) => {
                const severityColors = {
                  critical: "border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900",
                  warning: "border-yellow-200 bg-yellow-50 dark:bg-yellow-950/20 dark:border-yellow-900",
                  info: "border-blue-200 bg-blue-50 dark:bg-blue-950/20 dark:border-blue-900"
                };
                
                const severityIcons = {
                  critical: "text-red-600",
                  warning: "text-yellow-600",
                  info: "text-blue-600"
                };
                
                return (
                  <div
                    key={index}
                    className={`flex items-start gap-3 p-4 rounded-lg border ${severityColors[flag.severity]}`}
                    data-testid={`flag-${index}`}
                  >
                    <AlertTriangle className={`w-5 h-5 mt-0.5 ${severityIcons[flag.severity]}`} />
                    <div>
                      <p className="font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-1">
                        {flag.severity}
                      </p>
                      <p className="text-foreground">{flag.message}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CompanyDetail;