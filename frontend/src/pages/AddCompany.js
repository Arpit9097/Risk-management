import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AddCompany = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    ticker: "",
    revenue: "",
    profit: "",
    debt: "",
    equity: "",
    cash_flow: "",
    growth_rate: "",
    sector: ""
  });
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name || !formData.ticker || !formData.sector) {
      toast.error("Please fill in all required fields");
      return;
    }
    
    try {
      setLoading(true);
      
      const payload = {
        name: formData.name,
        ticker: formData.ticker.toUpperCase(),
        revenue: parseFloat(formData.revenue) || 0,
        profit: parseFloat(formData.profit) || 0,
        debt: parseFloat(formData.debt) || 0,
        equity: parseFloat(formData.equity) || 0,
        cash_flow: parseFloat(formData.cash_flow) || 0,
        growth_rate: parseFloat(formData.growth_rate) || 0,
        sector: formData.sector
      };
      
      await axios.post(`${API}/companies`, payload);
      toast.success("Company added successfully!");
      navigate("/companies");
    } catch (error) {
      console.error("Error adding company:", error);
      toast.error("Failed to add company");
    } finally {
      setLoading(false);
    }
  };
  
  const sectors = [
    "Technology",
    "Healthcare",
    "Financial Services",
    "Consumer Goods",
    "Energy",
    "Manufacturing",
    "Retail",
    "Telecommunications",
    "Real Estate",
    "Other"
  ];
  
  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in" data-testid="add-company-page">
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
      <div>
        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-2">
          Add Company
        </h1>
        <p className="text-muted-foreground text-lg">
          Enter financial data for risk assessment
        </p>
      </div>
      
      {/* Form */}
      <form onSubmit={handleSubmit} className="p-8 rounded-xl border bg-card shadow-sm space-y-6">
        {/* Basic Information */}
        <div>
          <h3 className="text-xl font-semibold mb-4">Basic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Company Name <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                data-testid="input-name"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="e.g., Apple Inc."
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Ticker Symbol <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                name="ticker"
                value={formData.ticker}
                onChange={handleChange}
                data-testid="input-ticker"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="e.g., AAPL"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-2">
                Sector <span className="text-destructive">*</span>
              </label>
              <select
                name="sector"
                value={formData.sector}
                onChange={handleChange}
                data-testid="input-sector"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                required
              >
                <option value="">Select a sector</option>
                {sectors.map(sector => (
                  <option key={sector} value={sector}>{sector}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        
        {/* Financial Data */}
        <div>
          <h3 className="text-xl font-semibold mb-4">Financial Data (in Millions)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Revenue (M)
              </label>
              <input
                type="number"
                step="0.01"
                name="revenue"
                value={formData.revenue}
                onChange={handleChange}
                data-testid="input-revenue"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="e.g., 1000.5"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Profit (M)
              </label>
              <input
                type="number"
                step="0.01"
                name="profit"
                value={formData.profit}
                onChange={handleChange}
                data-testid="input-profit"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="e.g., 150.25"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Total Debt (M)
              </label>
              <input
                type="number"
                step="0.01"
                name="debt"
                value={formData.debt}
                onChange={handleChange}
                data-testid="input-debt"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="e.g., 500.0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Equity (M)
              </label>
              <input
                type="number"
                step="0.01"
                name="equity"
                value={formData.equity}
                onChange={handleChange}
                data-testid="input-equity"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="e.g., 750.0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Cash Flow (M)
              </label>
              <input
                type="number"
                step="0.01"
                name="cash_flow"
                value={formData.cash_flow}
                onChange={handleChange}
                data-testid="input-cash-flow"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="e.g., 200.0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Growth Rate (%)
              </label>
              <input
                type="number"
                step="0.01"
                name="growth_rate"
                value={formData.growth_rate}
                onChange={handleChange}
                data-testid="input-growth-rate"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="e.g., 12.5"
              />
            </div>
          </div>
        </div>
        
        {/* Submit */}
        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={loading}
            data-testid="submit-button"
            className="px-6 py-2 bg-primary text-primary-foreground rounded-md font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Adding..." : "Add Company"}
          </button>
          <Link
            to="/companies"
            data-testid="cancel-button"
            className="px-6 py-2 border rounded-md font-medium hover:bg-accent transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
};

export default AddCompany;