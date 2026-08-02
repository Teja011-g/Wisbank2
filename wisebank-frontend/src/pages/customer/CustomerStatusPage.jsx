import { useEffect, useState } from "react";
import {
  RefreshCw,
  Search,
  ClipboardList,
  BadgeCheck,
  ShieldCheck,
  UserCheck,
  XCircle,
  CheckCircle,
  Clock,
  Building2,
  IndianRupee
} from "lucide-react";

import { getCustomerLoans } from "../../api/wisebankApi";
import { useAuth } from "../../context/AuthContext";

function CustomerStatusPage() {
  const { currentUser } = useAuth();

  const [loans, setLoans] = useState([]);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    amount: "all"
  });

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    total_pages: 0
  });

  function showToast(message, type = "success") {
    setToast({ message, type });

    setTimeout(() => {
      setToast(null);
    }, 3000);
  }

  function buildApiFilters(nextPage) {
    return {
      page: nextPage,
      limit: pagination.limit,
      search: filters.search.trim() || undefined,
      status: filters.status !== "all" ? filters.status : undefined,
      amount: filters.amount !== "all" ? filters.amount : undefined
    };
  }

  async function loadLoans(nextPage = pagination.page) {
    if (!currentUser?.customer_code) return;

    try {
      setLoading(true);

      const response = await getCustomerLoans(buildApiFilters(nextPage));
      const responseData = response.data || {};
      const loanList = responseData.items || [];

      setLoans(loanList);
      setPagination({
        page: responseData.page || nextPage,
        limit: responseData.limit || pagination.limit,
        total: responseData.total || 0,
        total_pages: responseData.total_pages || 0
      });

      if (loanList.length > 0) {
        const oldSelected = loanList.find(
          (loan) => loan.loan_code === selectedLoan?.loan_code
        );

        setSelectedLoan(oldSelected || loanList[0]);
      } else {
        setSelectedLoan(null);
      }
    } catch (error) {
      showToast(
        error.response?.data?.detail || "Unable to load loan status",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLoans(1);
  }, [currentUser, filters]);

  function updateFilter(name, value) {
    setFilters((prev) => ({
      ...prev,
      [name]: value
    }));

    setPagination((prev) => ({
      ...prev,
      page: 1
    }));
  }

  function formatAmount(amount) {
    return Number(amount || 0).toLocaleString("en-IN");
  }

  function formatDate(value) {
    if (!value) return "Time not available";

    return new Date(value).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function getStatusClass(status) {
    if (status === "Approved") return "success";
    if (status === "Rejected") return "danger";
    if (status === "Manager Review") return "warning";
    if (status === "Risk Completed") return "purple";
    if (status === "Risk Pending") return "info";
    if (status === "Verified") return "info";
    return "neutral";
  }

  function getStatusIcon(status) {
    if (status === "Approved") return <CheckCircle size={18} />;
    if (status === "Rejected") return <XCircle size={18} />;
    if (status === "Manager Review") return <UserCheck size={18} />;
    if (status === "Risk Completed") return <ShieldCheck size={18} />;
    if (status === "Risk Pending") return <ShieldCheck size={18} />;
    if (status === "Verified") return <BadgeCheck size={18} />;
    return <Clock size={18} />;
  }

  function getStepStatus(loan, step) {
    const order = [
      "Submitted",
      "Verified",
      "Risk Pending",
      "Risk Completed",
      "Manager Review",
      "Approved",
      "Rejected"
    ];

    const currentIndex = order.indexOf(loan.status);
    const stepIndex = order.indexOf(step);

    if (loan.status === "Rejected" && step === "Rejected") return "done";
    if (loan.status === "Approved" && step === "Approved") return "done";
    if (stepIndex < currentIndex) return "done";
    if (stepIndex === currentIndex) return "active";

    return "pending";
  }

  function handleSelectLoan(loan) {
    setSelectedLoan(loan);

    setTimeout(() => {
      const detailBox = document.getElementById("customer-selected-details");
      if (detailBox) {
        detailBox.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 100);
  }

  const chartData = [
    { label: "Total", value: pagination.total },
    { label: "Approved", value: loans.filter((loan) => loan.status === "Approved").length },
    { label: "Rejected", value: loans.filter((loan) => loan.status === "Rejected").length },
    {
      label: "In Progress",
      value: loans.filter(
        (loan) => loan.status !== "Approved" && loan.status !== "Rejected"
      ).length
    }
  ];

  return (
    <div className="page-section customer-status-page">
      {toast && <div className={`custom-toast ${toast.type}`}>{toast.message}</div>}

      <div className="page-header">
        <div>
          <p className="page-eyebrow">Customer Portal</p>
          <h1>Loan Status</h1>
          <p>Track your loan applications from submission to final manager decision.</p>
        </div>

        <button
          className="small-btn secondary"
          onClick={() => loadLoans(pagination.page)}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh Status
        </button>
      </div>

      <section className="stats-grid">
        {chartData.map((item) => (
          <div className="stat-card" key={item.label}>
            <span>{item.label === "Total" ? "Total Applications" : item.label}</span>
            <strong>{item.value}</strong>
            <p>
              {item.label === "Total"
                ? "All matching loan requests"
                : item.label === "Approved"
                ? "Loans approved by branch manager"
                : item.label === "Rejected"
                ? "Loans rejected by branch manager"
                : "Currently under bank review"}
            </p>
          </div>
        ))}
      </section>

      <section className="customer-status-visual-card">
        <div>
          <h3>Application Summary</h3>
          <p>Final results update here after manager approval or rejection.</p>
        </div>

        <div className="customer-status-mini-bars">
          {chartData.map((item) => (
            <div key={item.label}>
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="customer-status-main-layout">
        <div className="list-card fixed-list-card customer-applications-wide-card">
          <div className="customer-applications-header-row">
            <div className="section-title">
              <ClipboardList size={20} />
              <h3>My Applications</h3>
            </div>

            <span className="customer-application-count">
              {pagination.total} applications
            </span>
          </div>

          <section className="filter-toolbar compact-filter customer-application-filter">
            <div className="filter-search">
              <Search size={16} />
              <input
                placeholder="Search loan code, type, purpose, status"
                value={filters.search}
                onChange={(e) => updateFilter("search", e.target.value)}
              />
            </div>

            <select
              value={filters.status}
              onChange={(e) => updateFilter("status", e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="Submitted">Submitted</option>
              <option value="Verified">Verified</option>
              <option value="Risk Pending">Risk Pending</option>
              <option value="Risk Completed">Risk Completed</option>
              <option value="Manager Review">Manager Review</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>

            <select
              value={filters.amount}
              onChange={(e) => updateFilter("amount", e.target.value)}
            >
              <option value="all">All Amounts</option>
              <option value="below5">Below ₹5L</option>
              <option value="above5">₹5L and above</option>
            </select>
          </section>

          <div className="customer-application-scroll-box">
            {loading ? (
              <div className="empty-state">Loading your applications...</div>
            ) : loans.length === 0 ? (
              <div className="empty-state">No matching applications found</div>
            ) : (
              <div className="loan-card-list customer-application-row-list">
                {loans.map((loan) => (
                  <button
                    key={loan.loan_code}
                    className={
                      selectedLoan?.loan_code === loan.loan_code
                        ? "loan-select-card customer-application-row active"
                        : "loan-select-card customer-application-row"
                    }
                    onClick={() => handleSelectLoan(loan)}
                  >
                    <div className="customer-row-main">
                      <strong>{loan.loan_type}</strong>
                      <span>{loan.loan_code}</span>
                    </div>

                    <div className="customer-row-purpose">
                      <span>{loan.purpose || "Loan Purpose"}</span>
                      <em>{loan.branch_name || "Branch"}</em>
                    </div>

                    <div className="customer-row-status">
                      <span className={`customer-status-small-pill ${getStatusClass(loan.status)}`}>
                        {loan.status}
                      </span>
                    </div>

                    <div className="customer-row-amount">
                      <p>₹{formatAmount(loan.loan_amount)}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pagination-row">
            <button
              className="small-btn secondary"
              disabled={pagination.page <= 1 || loading}
              onClick={() => loadLoans(pagination.page - 1)}
            >
              Previous
            </button>

            <span>Page {pagination.page} of {pagination.total_pages || 1}</span>

            <button
              className="small-btn secondary"
              disabled={pagination.page >= pagination.total_pages || loading}
              onClick={() => loadLoans(pagination.page + 1)}
            >
              Next
            </button>
          </div>
        </div>

        <div
          id="customer-selected-details"
          className="detail-card fixed-detail-card customer-selected-details-wide-card"
        >
          {!selectedLoan ? (
            <div className="empty-state">Select a loan to view status</div>
          ) : (
            <>
              <div className="detail-card-header">
                <div>
                  <h3>{selectedLoan.loan_type}</h3>
                  <p>{selectedLoan.loan_code}</p>
                </div>

                <span className={`customer-final-status ${getStatusClass(selectedLoan.status)}`}>
                  {getStatusIcon(selectedLoan.status)}
                  {selectedLoan.status}
                </span>
              </div>

              <div className="customer-profile-grid">
                <div>
                  <IndianRupee size={18} />
                  <span>Loan Amount</span>
                  <strong>₹{formatAmount(selectedLoan.loan_amount)}</strong>
                </div>

                <div>
                  <Building2 size={18} />
                  <span>Branch</span>
                  <strong>{selectedLoan.branch_name || "Not available"}</strong>
                </div>

                <div>
                  <Clock size={18} />
                  <span>Applied On</span>
                  <strong>{formatDate(selectedLoan.created_at)}</strong>
                </div>

                <div>
                  <ClipboardList size={18} />
                  <span>Purpose</span>
                  <strong>{selectedLoan.purpose || "Not available"}</strong>
                </div>
              </div>

              <div className="loan-detail-box">
                <h4>Current Processing Status</h4>

                <div className="customer-loan-timeline">
                  {["Submitted", "Verified", "Risk Pending", "Risk Completed", "Manager Review"].map((step) => (
                    <div key={step} className={`timeline-step ${getStepStatus(selectedLoan, step)}`}>
                      <span>{getStatusIcon(step)}</span>
                      <strong>{step}</strong>
                    </div>
                  ))}
                </div>

                {selectedLoan.manager_decision_reason && (
                  <div className="form-info-box">
                    <strong>Manager Decision Reason:</strong>
                    <br />
                    {selectedLoan.manager_decision_reason}
                  </div>
                )}
              </div>

              {selectedLoan.history?.length > 0 && (
                <div className="loan-detail-box">
                  <h4>Application History</h4>
                  {selectedLoan.history.map((item) => (
                    <p key={item.id}>
                      <strong>{item.action}</strong> — {item.performed_by_name || "System"} ({formatDate(item.created_at)})
                    </p>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}

export default CustomerStatusPage;
