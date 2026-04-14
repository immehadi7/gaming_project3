import api from "./api";

// ── Orders ───────────────────────────────────────────────────────────────────
export const fetchAvailableOrders = async (filters = {}) => {
  const params = new URLSearchParams(filters).toString();
  const response = await api.get(`/employee/orders${params ? "?" + params : ""}`);
  return response.data;
};

export const fetchMyEmployeeOrders = async () => {
  const response = await api.get("/employee/my-orders");
  return response.data;
};

export const acceptEmployeeOrder = async (id) => {
  const response = await api.patch(`/employee/orders/${id}/accept`);
  return response.data;
};

export const updateEmployeeOrderStatus = async (id, payload) => {
  const response = await api.patch(`/employee/orders/${id}/status`, payload);
  return response.data;
};

export const fetchEmployeeStats = async () => {
  const response = await api.get("/employee/stats");
  return response.data;
};

export const toggleOnlineStatus = async () => {
  const response = await api.patch("/employee/toggle-online");
  return response.data;
};

// ── Service Posts ─────────────────────────────────────────────────────────────
export const createServicePost = async (payload) => {
  const response = await api.post("/employee/service-posts", payload);
  return response.data;
};

export const fetchMyServicePosts = async () => {
  const response = await api.get("/employee/service-posts/mine");
  return response.data;
};

export const updateServicePost = async (id, payload) => {
  const response = await api.patch(`/employee/service-posts/${id}`, payload);
  return response.data;
};

export const deleteServicePost = async (id) => {
  const response = await api.delete(`/employee/service-posts/${id}`);
  return response.data;
};

// ── Public: all active posts (homepage) ──────────────────────────────────────
export const fetchPublicServicePosts = async () => {
  const response = await api.get("/employee/service-posts/public");
  return response.data;
};
