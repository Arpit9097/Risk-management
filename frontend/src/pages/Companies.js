import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Trash2, Eye, RefreshCw } from "lucide-react";
import RiskBadge from "@/components/RiskBadge";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Companies = () => {
  const [companies, setCompanies] = useState([]);
  const [riskData, setRiskData] = useState({});
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  
  useEffect(() => {
    fetchCompanies();
  }, []);
  
  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const [companiesRes, overviewRes] = await Promise.all([
        axios.get(`${API}/companies`),
        axios.get(`${API}/dashboard/overview`)
      ]);
      
      setCompanies(companiesRes.data);
      
      // Fetch risk data for each company
      const riskPromises = companiesRes.data.map(company =>
        axios.get(`${API}/risk-analysis/${company.id}`)
          .then(res => ({ [company.id]: res.data }))
          .catch(() => ({ [company.id]: null }))
      );
      
      const riskResults = await Promise.all(riskPromises);
      const riskMap = Object.assign({}, ...riskResults);
      setRiskData(riskMap);
    } catch (error) {
      console.error("Error fetching companies:", error);
      toast.error("Failed to load companies");
    } finally {
      setLoading(false);
    }
  };
  
  const handleDelete = async () => {
    if (!deleteId) return;
    
    try {
      await axios.delete(`${API}/companies/${deleteId}`);
      toast.success("Company deleted successfully");
      setDeleteId(null);
      fetchCompanies();
    } catch (error) {
      console.error("Error deleting company:", error);
      toast.error("Failed to delete company");
    }
  };
  
  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6 animate-in" data-testid="companies-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-2">
            Companies
          </h1>
          <p className="text-muted-foreground text-lg">
            Manage your portfolio companies
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchCompanies}
            data-testid="refresh-button"
            className="flex items-center gap-2 px-4 py-2 rounded-md border bg-card hover:bg-accent transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <Link
            to="/add-company"
            data-testid="add-company-button"
            className="px-6 py-2 bg-primary text-primary-foreground rounded-md font-medium hover:bg-primary/90 transition-colors"
          >
            Add Company
          </Link>
        </div>
      </div>
      
      {/* Companies Table */}
      {companies.length === 0 ? (
        <div className="text-center py-12 border rounded-xl bg-card">
          <p className="text-muted-foreground mb-4">No companies in portfolio</p>
          <Link
            to="/add-company"
            className="inline-block px-6 py-2 bg-primary text-primary-foreground rounded-md font-medium hover:bg-primary/90 transition-colors"
          >
            Add Your First Company
          </Link>
        </div>
      ) : (
        <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full" data-testid="companies-table">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left px-6 py-4 font-semibold text-sm text-muted-foreground">Company</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm text-muted-foreground">Ticker</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm text-muted-foreground">Sector</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm text-muted-foreground">Revenue</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm text-muted-foreground">Risk</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm text-muted-foreground">Health Score</th>
                  <th className="text-right px-6 py-4 font-semibold text-sm text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {companies.map((company) => {
                  const risk = riskData[company.id];
                  return (
                    <tr key={company.id} className="hover:bg-muted/30 transition-colors" data-testid={`company-row-${company.ticker}`}>
                      <td className="px-6 py-4">
                        <Link to={`/company/${company.id}`} className="font-semibold text-foreground hover:text-primary transition-colors">
                          {company.name}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground font-mono text-sm">{company.ticker}</td>
                      <td className="px-6 py-4 text-muted-foreground">{company.sector}</td>
                      <td className="px-6 py-4 text-foreground font-semibold">${company.revenue.toFixed(1)}M</td>
                      <td className="px-6 py-4">
                        {risk ? (
                          <RiskBadge category={risk.risk_category} score={risk.risk_score} />
                        ) : (
                          <span className="text-muted-foreground text-sm">N/A</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {risk ? (
                          <span className="text-foreground font-semibold">{risk.health_score.toFixed(1)}</span>
                        ) : (
                          <span className="text-muted-foreground text-sm">N/A</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/company/${company.id}`}
                            data-testid={`view-company-${company.ticker}`}
                            className="p-2 hover:bg-accent rounded-md transition-colors"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => setDeleteId(company.id)}
                            data-testid={`delete-company-${company.ticker}`}
                            className="p-2 hover:bg-destructive/10 hover:text-destructive rounded-md transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent data-testid="delete-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this company and all associated risk assessments.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} data-testid="confirm-delete" className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Companies;