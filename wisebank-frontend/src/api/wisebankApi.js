import api from "./axios";

/* AUTH */

export const loginUser = (data) => {
  return api.post("/auth/login", data);
};

export const registerCustomer = (data) => {
  return api.post("/auth/register-customer", data);
};

export const changePassword = (data) => {
  return api.put("/auth/change-password", data);
};

export const sendPasswordCode = (data) => {
  return api.post("/auth/send-password-code", data);
};

export const verifyPasswordCode = (data) => {
  return api.post("/auth/verify-password-code", data);
};

export const resetPasswordWithCode = (data) => {
  return api.post("/auth/reset-password-with-code", data);
};

export const getLoggedInUser = () => {
  return api.get("/auth/me");
};

export const getProfile = (userCode) => {
  return api.get(`/profile/${userCode}`);
};

/* DASHBOARDS */

export const getManagerDashboard = (employeeCode) => {
  return api.get(`/dashboard/manager/${employeeCode}`);
};

export const getAdminDashboard = (viewerCode = null) => {
  if (viewerCode) {
    return api.get("/dashboard/admin", {
      params: {
        viewer_code: viewerCode
      }
    });
  }

  return api.get("/dashboard/admin");
};

export const getSuperAdminDashboard = () => {
  return api.get("/dashboard/super-admin");
};

/* BRANCHES */

export const getBranches = () => {
  return api.get("/branches");
};

export const createBranch = (data) => {
  return api.post("/branches", data);
};

export const deleteBranch = (branchCode) => {
  return api.delete(`/branches/${branchCode}`);
};

/* EMPLOYEES */

export const getEmployees = (viewerCode = null) => {
  if (viewerCode) {
    return api.get("/employees", {
      params: {
        viewer_code: viewerCode
      }
    });
  }

  return api.get("/employees");
};

export const createEmployee = (data) => {
  return api.post("/employees", data);
};

export const deleteEmployee = (employeeCode) => {
  return api.delete(`/employees/${employeeCode}`);
};

/* CUSTOMER LOANS */

export const applyLoan = (data) => {
  return api.post("/loans/apply", data);
};

export const getCustomerLoans = (customerCode) => {
  return api.get(`/loans/customer/${customerCode}`);
};

/* LOAN OFFICER - NEW PRODUCTION STYLE */

export const getLoanOfficerTasks = (params = {}) => {
  return api.get("/api/v1/loans/loan-officer", { params });
};

export const getLoanOfficerSummary = (employeeCode) => {
  return api.get(`/loans/loan-officer/${employeeCode}/summary`);
};

export const claimLoanOfficerTask = (loanCode) => {
  return api.put(`/api/v1/loans/${loanCode}/claim-loan-officer`);
};

export const verifyLoan = (loanCode) => {
  return api.put(`/api/v1/loans/${loanCode}/verify`);
};

export const forwardToRisk = (loanCode) => {
  return api.put(`/api/v1/loans/${loanCode}/forward-to-risk`);
};

/* RISK OFFICER - NEW PRODUCTION STYLE */

export const getRiskTasks = (params = {}) => {
  return api.get("/api/v1/loans/risk-officer", { params });
};

export const getRiskOfficerSummary = (employeeCode) => {
  return api.get(`/loans/risk-officer/${employeeCode}/summary`);
};

export const claimRiskOfficerTask = (loanCode) => {
  return api.put(`/api/v1/loans/${loanCode}/claim-risk-officer`);
};

export const predictRisk = (loanCode, data) => {
  return api.post(`/api/v1/loans/${loanCode}/predict-risk`, data);
};

export const forwardToManager = (loanCode) => {
  return api.put(`/api/v1/loans/${loanCode}/forward-to-manager`);
};

/* MANAGER - NEW PRODUCTION STYLE */

export const getManagerLoans = (params = {}) => {
  return api.get("/api/v1/loans/manager", { params });
};

export const managerDecision = (loanCode, data) => {
  return api.put(`/api/v1/loans/${loanCode}/manager-decision`, data);
};

/* REPORTS */

export const getRiskReports = (params = {}) => {
  return api.get("/risk-reports", { params });
};

export const getAuditLogs = () => {
  return api.get("/audit-logs");
};