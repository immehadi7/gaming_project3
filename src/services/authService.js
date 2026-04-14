import api from "./api";

// ── Client ───────────────────────────────────────────────────────────────────
export const registerUser = async (payload) => {
  const response = await api.post("/auth/register", payload);
  return response.data;
};

export const loginUser = async (payload) => {
  const response = await api.post("/auth/login", payload);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};

// ── Employee ─────────────────────────────────────────────────────────────────
export const sendEmployeeVerificationCode = async (phone_number) => {
  const response = await api.post("/auth/employee/send-code", { phone_number });
  return response.data;
};

export const registerEmployee = async (payload) => {
  // payload: { username, email, password, phone_number, code }
  const response = await api.post("/auth/employee/register", payload);
  return response.data;
};

export const loginEmployee = async (payload) => {
  // payload: { email, password }
  const response = await api.post("/auth/employee/login", payload);
  return response.data;
};

// ── Super Admin ───────────────────────────────────────────────────────────────
export const loginSuperAdmin = async (payload) => {
  const response = await api.post("/auth/superadmin/login", payload);
  return response.data;
};
