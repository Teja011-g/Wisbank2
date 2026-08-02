import api from "./axios";

/* AUTH */

export const loginUser = (data) => {
  return api.post("/auth/login", data);
};

export const registerCustomer = (data) => {
  return api.post("/auth/register-customer", data);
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

/* DASHBOARDS */

export const getManagerDashboard = () => {
  return api.get("/api/v1/dashboard/manager");
};

export const getAdminDashboard = () => {
  return api.get("/api/v1/dashboard/admin");
};

export const getSuperAdminDashboard = () => {
  return api.get("/api/v1/dashboard/super-admin");
};

/* BRANCHES */

export const getBranches = (params = {}) => {
  return api.get("/api/v1/branches", { params });
};

export const createBranch = (data) => {
  return api.post("/api/v1/branches", data);
};

export const deleteBranch = (branchCode) => {
  return api.delete(`/api/v1/branches/${branchCode}`);
};

/* EMPLOYEES */

export const getEmployees = (params = {}) => {
  return api.get("/api/v1/employees", { params });
};

export const createEmployee = (data) => {
  return api.post("/api/v1/employees", data);
};

export const deleteEmployee = (employeeCode) => {
  return api.delete(`/api/v1/employees/${employeeCode}`);
};

/* CUSTOMER LOANS */

export const applyLoan = (data) => {
  return api.post("/api/v1/loans/apply", data);
};

export const getCustomerLoans = (params = {}) => {
  return api.get("/api/v1/loans/customer", { params });
};

/* LOAN OFFICER */

export const getLoanOfficerTasks = (params = {}) => {
  return api.get("/api/v1/loans/loan-officer", { params });
};

export const getLoanOfficerSummary = () => {
  return api.get("/api/v1/loans/loan-officer/summary");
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

/* RISK OFFICER */

export const getRiskTasks = (params = {}) => {
  return api.get("/api/v1/loans/risk-officer", { params });
};

export const getRiskOfficerSummary = () => {
  return api.get("/api/v1/loans/risk-officer/summary");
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

/* MANAGER */

export const getManagerLoans = (params = {}) => {
  return api.get("/api/v1/loans/manager", { params });
};

export const managerDecision = (loanCode, data) => {
  return api.put(`/api/v1/loans/${loanCode}/manager-decision`, data);
};

/* REPORTS */

export const getRiskReports = (params = {}) => {
  return api.get("/api/v1/risk-reports", { params });
};

export const getAuditLogs = () => {
  return api.get("/api/v1/audit-logs");
};