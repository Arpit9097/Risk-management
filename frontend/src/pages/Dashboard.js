import { useEffect, useState } from "react";
import axios from "axios";
import { Building2, TrendingUp, AlertCircle, Activity } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import MetricCard from "@/components/MetricCard";
import RiskBadge from "@/components/RiskBadge";
import { Link } from "react-router-dom";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    fetchOverview();
  }, []);
  
  const fetchOverview = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/dashboard/overview`);
      setOverview(response.data);
    } catch (error) {
      console.error("Error fetching overview:", error);
      toast.error("Failed to load dashboard data");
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
  
  if (!overview) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No data available</p>
      </div>
    );
  }
  
  const riskChartData = [
    { name: "Low Risk", value: overview.risk_distribution.Low, color: "hsl(var(--risk-low))" },
    { name: "Medium Risk", value: overview.risk_distribution.Medium, color: "hsl(var(--risk-medium))" },
    { name: "High Risk", value: overview.risk_distribution.High, color: "hsl(var(--risk-high))" },
  ].filter(item => item.value > 0);
  
  return (
    <div className="space-y-8 animate-in" data-testid="dashboard">
      {/* Header */}
      <div>
        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-2">
          Portfolio Overview
        </h1>
        <p className="text-muted-foreground text-lg">
          Real-time risk assessment and portfolio intelligence
        </p>
      </div>
      
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Companies"
          value={overview.total_companies}
          subtitle="In portfolio"
          icon={Building2}
        />
        <MetricCard
          title="Avg Health Score"
          value={overview.average_health_score.toFixed(1)}
          subtitle="Out of 100"
          icon={Activity}
        />
        <MetricCard
          title="Portfolio Value"
          value={`$${(overview.total_portfolio_value).toFixed(0)}M`}
          subtitle="Total revenue"
          icon={TrendingUp}
        />
        <MetricCard
          title="High Risk Alert"
          value={overview.high_risk_companies.length}
          subtitle="Companies need attention"
          icon={AlertCircle}
        />
      </div>
      
      {/* Charts and Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Distribution Chart */}
        <div className="p-6 rounded-xl border bg-card shadow-sm" data-testid="risk-chart">
          <h3 className="text-2xl font-semibold mb-6">Risk Distribution</h3>
          {riskChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={riskChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {riskChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-muted-foreground text-center py-12">No data available</p>
          )}
        </div>
        
        {/* Recent Companies */}
        <div className="p-6 rounded-xl border bg-card shadow-sm" data-testid="recent-companies">
          <h3 className="text-2xl font-semibold mb-6">Recent Companies</h3>
          {overview.recent_companies.length > 0 ? (
            <div className="space-y-3">
              {overview.recent_companies.map((company) => (
                <Link
                  key={company.id}
                  to={`/company/${company.id}`}
                  data-testid={`company-link-${company.ticker}`}
                  className="flex items-center justify-between p-4 rounded-lg border bg-secondary/30 hover:bg-secondary/50 transition-colors"
                >
                  <div>
                    <p className="font-semibold text-foreground">{company.name}</p>
                    <p className="text-sm text-muted-foreground">{company.ticker} · {company.sector}</p>
                  </div>
                  <RiskBadge category={company.risk_category} score={company.risk_score} />
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-12">No companies yet</p>
          )}
        </div>
      </div>
      
      {/* High Risk Alerts */}
      {overview.high_risk_companies.length > 0 && (
        <div className="p-6 rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900" data-testid="high-risk-alerts">
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <h3 className="text-xl font-semibold text-red-900 dark:text-red-100">High Risk Companies</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {overview.high_risk_companies.map((company) => (
              <Link
                key={company.id}
                to={`/company/${company.id}`}
                data-testid={`high-risk-company-${company.ticker}`}
                className="flex items-center justify-between p-4 rounded-lg bg-white dark:bg-slate-900 border hover:shadow-md transition-shadow"
              >
                <div>
                  <p className="font-semibold text-foreground">{company.name}</p>
                  <p className="text-sm text-muted-foreground">{company.ticker}</p>
                </div>
                <span className="text-sm font-bold text-red-600">{company.risk_score}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;