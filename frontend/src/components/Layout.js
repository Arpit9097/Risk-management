import { Outlet, Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Building2, PlusCircle, TrendingUp } from "lucide-react";

const Navigation = () => {
  const location = useLocation();
  
  const links = [
    { path: "/", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/companies", icon: Building2, label: "Companies" },
    { path: "/add-company", icon: PlusCircle, label: "Add Company" },
  ];
  
  return (
    <nav className="flex flex-col gap-2">
      {links.map((link) => {
        const Icon = link.icon;
        const isActive = location.pathname === link.path;
        
        return (
          <Link
            key={link.path}
            to={link.path}
            data-testid={`nav-${link.label.toLowerCase().replace(" ", "-")}`}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            }`}
          >
            <Icon className="w-5 h-5" />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
};

export const Layout = () => {
  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-72 border-r border-border bg-card p-6 flex flex-col">
        <div className="mb-8">
          <Link to="/" className="flex items-center gap-2" data-testid="logo">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">RiskIQ</h1>
              <p className="text-xs text-muted-foreground">Portfolio Intelligence</p>
            </div>
          </Link>
        </div>
        
        <Navigation />
        
        <div className="mt-auto pt-6 border-t border-border">
          <div className="p-4 rounded-lg bg-secondary/50">
            <p className="text-xs font-semibold text-foreground mb-1">Financial Risk System</p>
            <p className="text-xs text-muted-foreground">Deloitte-Style Analytics</p>
          </div>
        </div>
      </aside>
      
      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="container mx-auto p-8 max-w-7xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;