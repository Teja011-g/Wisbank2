import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  UsersRound,
  Landmark,
  ClipboardList,
  RefreshCw,
  Search
} from "lucide-react";

import { getSuperAdminDashboard } from "../../api/wisebankApi";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from "recharts";

const COLORS = ["#2563eb", "#16a34a", "#f59e0b", "#dc2626", "#7c3aed"];

function SuperAdminDashboard() {
  // Debug: Log when component renders
  console.log("=== SuperAdminDashboard RENDER START ===");

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({
    search: "",
    sort: "loans"
  });

  // Debug: Log state
  console.log("State:", { dashboard, loading, error });

  async function loadDashboard() {
    console.log("=== loadDashboard START ===");
    try {
      setLoading(true);
      setError("");
      
      console.log("Calling getSuperAdminDashboard()...");
      const response = await getSuperAdminDashboard();
      
      console.log("Response received:", response);
      console.log("Response data:", response.data);
      
      if (!response.data) {
        console.error("No data in response!");
        setError("No data received from server");
        return;
      }
      
      setDashboard(response.data);
      console.log("Dashboard set successfully");
    } catch (error) {
      console.error("=== ERROR in loadDashboard ===");
      console.error("Error:", error);
      console.error("Error response:", error.response);
      console.error("Error data:", error.response?.data);
      setError(error.response?.data?.detail || "Failed to load dashboard");
    } finally {
      setLoading(false);
      console.log("=== loadDashboard END ===");
    }
  }

  useEffect(() => {
    console.log("=== useEffect RUNNING ===");
    loadDashboard();
  }, []);

  function updateFilter(name, value) {
    setFilters((prev) => ({
      ...prev,
      [name]: value
    }));
  }

  // Safely get branch data with fallback
  const branchData = useMemo(() => {
    console.log("Calculating branchData...");
    const data = dashboard?.branch_performance || dashboard?.branches || [];
    console.log("branchData:", data);
    return data;
  }, [dashboard]);

  const filteredBranchData = useMemo(() => {
    console.log("Calculating filteredBranchData...");
    const filtered = branchData
      .filter((branch) =>
        branch.branch_name?.toLowerCase().includes(filters.search.toLowerCase() || "")
      )
      .sort((a, b) => Number(b[filters.sort] || 0) - Number(a[filters.sort] || 0));
    console.log("filteredBranchData:", filtered);
    return filtered;
  }, [branchData, filters]);

  const roleData = dashboard?.role_distribution || [];

  // Debug: Log before render
  console.log("About to render, error:", error);

  // Show error if any
  if (error) {
    console.log("Rendering error state");
    return (
      <div className="page-section" style={{ padding: "20px" }}>
        <div className="auth-error" style={{ padding: "20px", background: "#fee", borderRadius: "8px" }}>
          <h3>Error Loading Dashboard</h3>
          <p style={{ color: "red" }}>{error}</p>
          <button 
            className="small-btn secondary" 
            onClick={loadDashboard}
            style={{ marginTop: "10px" }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Show loading state
  if (loading) {
    console.log("Rendering loading state");
    return (
      <div className="page-section" style={{ padding: "20px" }}>
        <div className="empty-state">
          <p>Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  // Show empty state if no dashboard data
  if (!dashboard) {
    console.log("Rendering empty state (no dashboard data)");
    return (
      <div className="page-section" style={{ padding: "20px" }}>
        <div className="empty-state">
          <h3>No Dashboard Data</h3>
          <p>Waiting for data from server...</p>
          <button 
            className="small-btn secondary" 
            onClick={loadDashboard}
            style={{ marginTop: "10px" }}
          >
            Refresh
          </button>
        </div>
      </div>
    );
  }

  console.log("Rendering main dashboard with data:", dashboard);

  return (
    <div className="page-section">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Super Admin</p>
          <h1>System Dashboard</h1>
          <p>
            Monitor all branches, customers, employees, loan performance and
            role distribution.
          </p>
        </div>

        <button className="small-btn secondary" onClick={loadDashboard} disabled={loading}>
          <RefreshCw size={16} className={loading ? "spin" : ""} />
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      <section className="stats-grid same-row-grid">
        <div className="stat-card">
          <span>Branches</span>
          <strong>{dashboard?.total_branches || 0}</strong>
          <p>Total active branches</p>
        </div>

        <div className="stat-card">
          <span>Employees</span>
          <strong>{dashboard?.total_employees || 0}</strong>
          <p>All bank staff</p>
        </div>

        <div className="stat-card">
          <span>Customers</span>
          <strong>{dashboard?.total_customers || 0}</strong>
          <p>Registered customers</p>
        </div>

        <div className="stat-card">
          <span>Loans</span>
          <strong>{dashboard?.total_loans || 0}</strong>
          <p>Total loan applications</p>
        </div>
      </section>

      {branchData.length === 0 ? (
        <div className="empty-state">
          <Building2 size={38} />
          <h3>No branch data available</h3>
          <p>Create branches to see performance data here.</p>
        </div>
      ) : (
        <>
          <section className="dashboard-equal-two same-row-grid">
            <div className="chart-card fixed-chart-card">
              <h3>Branch Loans</h3>
              <p>Loan volume by branch.</p>

              <div className="chart-body">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={filteredBranchData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="branch_name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="loans" fill="#2563eb" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="chart-card fixed-chart-card">
              <h3>Customer Growth by Branch</h3>
              <p>Customers registered under each branch.</p>

              <div className="chart-body">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={filteredBranchData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="branch_name" />
                    <YAxis />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="customers"
                      stroke="#16a34a"
                      strokeWidth={3}
                      dot
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          <section className="dashboard-equal-two same-row-grid">
            <div className="chart-card fixed-chart-card">
              <h3>Approval Rate</h3>
              <p>Branch approval percentage.</p>

              <div className="chart-body">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={filteredBranchData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="branch_name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="approval_rate" fill="#f59e0b" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="chart-card fixed-chart-card">
              <h3>Employee Role Split</h3>
              <p>Employees grouped by role.</p>

              <div className="chart-body">
                {roleData.filter(item => item.count > 0).length === 0 ? (
                  <div className="empty-state">No role data available</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={roleData.filter((item) => item.count > 0)}
                        dataKey="count"
                        nameKey="role"
                        innerRadius={68}
                        outerRadius={105}
                        paddingAngle={4}
                      >
                        {roleData.map((item, index) => (
                          <Cell key={item.role} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </section>

          <section className="filter-toolbar full-filter-row">
            <div className="filter-search">
              <Search size={16} />
              <input
                placeholder="Search branch"
                value={filters.search}
                onChange={(e) => updateFilter("search", e.target.value)}
              />
            </div>

            <select
              value={filters.sort}
              onChange={(e) => updateFilter("sort", e.target.value)}
            >
              <option value="loans">Sort by Loans</option>
              <option value="customers">Sort by Customers</option>
              <option value="approved">Sort by Approved</option>
              <option value="rejected">Sort by Rejected</option>
              <option value="approval_rate">Sort by Approval Rate</option>
            </select>
          </section>

          <section className="table-card same-row-card">
            <div className="section-title">
              <Building2 size={20} />
              <h3>Branch Performance</h3>
            </div>

            {filteredBranchData.length === 0 ? (
              <div className="empty-state">No branches found</div>
            ) : (
              <div className="responsive-table-wrap">
                <table className="clean-table">
                  <thead>
                    <tr>
                      <th>Branch</th>
                      <th>Customers</th>
                      <th>Loans</th>
                      <th>Approved</th>
                      <th>Rejected</th>
                      <th>Approval Rate</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredBranchData.map((branch) => (
                      <tr key={branch.branch_code}>
                        <td>
                          <strong>{branch.branch_name}</strong>
                          <span>{branch.branch_code}</span>
                        </td>
                        <td>{branch.customers || 0}</td>
                        <td>{branch.loans || 0}</td>
                        <td>{branch.approved || 0}</td>
                        <td>{branch.rejected || 0}</td>
                        <td>{branch.approval_rate || 0}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default SuperAdminDashboard;