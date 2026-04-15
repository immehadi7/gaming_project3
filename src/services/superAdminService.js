import api from "./api";

const BASE = "/superadmin";

export const fetchAdminStats = async () => (await api.get(`${BASE}/stats`)).data;
export const fetchAllUsers = async (params = {}) => {
  const q = new URLSearchParams(params).toString();
  return (await api.get(`${BASE}/users${q ? "?" + q : ""}`)).data;
};
export const banUser = async (id) => (await api.patch(`${BASE}/users/${id}/ban`)).data;
export const unbanUser = async (id) => (await api.patch(`${BASE}/users/${id}/unban`)).data;
export const deleteUser = async (id) => (await api.delete(`${BASE}/users/${id}`)).data;
export const changeUserRole = async (id, role) =>
  (await api.patch(`${BASE}/users/${id}/role`, { role })).data;
export const fetchAllEmployees = async () => (await api.get(`${BASE}/employees`)).data;
export const createEmployeeAccount = async (payload) =>
  (await api.post(`${BASE}/employees`, payload)).data;
export const fetchAllAdmins = async () => (await api.get(`${BASE}/admins`)).data;
export const createAdminAccount = async (payload) =>
  (await api.post(`${BASE}/admins`, payload)).data;
export const deleteAdminAccount = async (id) =>
  (await api.delete(`${BASE}/admins/${id}`)).data;
export const resetAdminPassword = async (id, new_password) =>
  (await api.patch(`${BASE}/admins/${id}/reset-password`, { new_password })).data;
export const fetchAdminOrders = async (params = {}) => {
  const q = new URLSearchParams(params).toString();
  return (await api.get(`${BASE}/orders${q ? "?" + q : ""}`)).data;
};
export const adminUpdateOrder = async (id, payload) =>
  (await api.patch(`${BASE}/orders/${id}`, payload)).data;
export const adminDeleteOrder = async (id) =>
  (await api.delete(`${BASE}/orders/${id}`)).data;
export const fetchAdminContactMessages = async () =>
  (await api.get(`${BASE}/contact-messages`)).data;
export const fetchRevenueReport = async (period = "monthly") =>
  (await api.get(`${BASE}/reports/revenue?period=${period}`)).data;
export const fetchUserGrowthReport = async () =>
  (await api.get(`${BASE}/reports/user-growth`)).data;
