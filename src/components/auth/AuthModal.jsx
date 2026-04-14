import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  loginUser,
  registerUser,
  loginEmployee,
  registerEmployee,
  sendEmployeeVerificationCode,
} from "../../services/authService";
import { setAuthData } from "../../utils/auth";
import "./authModal.css";

// ── Shared input style ────────────────────────────────────────────────────────
const inputStyle = {
  width: "100%",
  marginBottom: "12px",
  padding: "13px 14px",
  borderRadius: "12px",
  border: "1px solid #374151",
  background: "#172033",
  color: "#fff",
  outline: "none",
  fontSize: "14px",
};

const btnBase = {
  width: "100%",
  padding: "13px 14px",
  borderRadius: "12px",
  border: "none",
  fontWeight: 800,
  cursor: "pointer",
  fontSize: "15px",
  marginBottom: "10px",
};

// ─────────────────────────────────────────────────────────────────────────────
//  CLIENT AUTH PANEL
// ─────────────────────────────────────────────────────────────────────────────
function ClientPanel({ mode, setMode, onAuthSuccess, onClose }) {
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setForm({ username: "", email: "", password: "" });
    setError("");
    setSuccess("");
  }, [mode]);

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (mode === "register" && !form.username.trim())
      return setError("请输入用户名");
    if (!form.email.trim()) return setError("请输入邮箱");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      return setError("邮箱格式无效");
    if (form.password.length < 6) return setError("密码至少需要6位");

    try {
      setLoading(true);

      if (mode === "login") {
        const data = await loginUser({
          email: form.email.trim().toLowerCase(),
          password: form.password.trim(),
        });

        if (data?.token && data?.user) {
          setAuthData({ token: data.token, user: data.user });
          if (onAuthSuccess) onAuthSuccess(data.user);
          onClose();
          return;
        }
        setError(data?.message || "登录失败，请重试");
      } else {
        const data = await registerUser({
          username: form.username.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password.trim(),
          role: "client",
        });

        if (data?.token && data?.user) {
          setAuthData({ token: data.token, user: data.user });
          if (onAuthSuccess) onAuthSuccess(data.user);
          onClose();
          return;
        }
        setSuccess(data?.message || "注册成功，请登录");
        setMode("login");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "操作失败，请重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
        {["login", "register"].map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            style={{
              flex: 1,
              padding: "10px",
              borderRadius: "10px",
              border: "1px solid rgba(255,255,255,0.1)",
              cursor: "pointer",
              background: mode === m ? "#06b6d4" : "#253041",
              color: "#fff",
              fontWeight: 700,
              fontSize: "14px",
            }}
          >
            {m === "login" ? "登录" : "注册"}
          </button>
        ))}
      </div>

      {mode === "register" && (
        <input
          name="username"
          type="text"
          placeholder="请输入用户名"
          value={form.username}
          onChange={handleChange}
          style={inputStyle}
        />
      )}

      <input
        name="email"
        type="email"
        placeholder="请输入邮箱"
        value={form.email}
        onChange={handleChange}
        style={inputStyle}
      />

      <input
        name="password"
        type="password"
        placeholder="请输入密码"
        value={form.password}
        onChange={handleChange}
        style={inputStyle}
      />

      {error && (
        <div style={{ color: "#ff8ea1", marginBottom: "12px", fontSize: "14px" }}>
          {error}
        </div>
      )}
      {success && (
        <div style={{ color: "#7df9b6", marginBottom: "12px", fontSize: "14px" }}>
          {success}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        style={{
          ...btnBase,
          background: "linear-gradient(135deg, #00eaff, #67e8f9)",
          color: "#081018",
          opacity: loading ? 0.7 : 1,
          cursor: loading ? "not-allowed" : "pointer",
        }}
      >
        {loading ? "处理中..." : mode === "login" ? "立即登录" : "立即注册"}
      </button>
    </form>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
//  EMPLOYEE AUTH PANEL
// ─────────────────────────────────────────────────────────────────────────────
function EmployeePanel({ mode, setMode, onAuthSuccess, onClose }) {
  const navigate = useNavigate();

  // login state
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });

  // register multi-step state
  const [step, setStep] = useState(1); // 1 = details, 2 = verification
  const [regForm, setRegForm] = useState({
    username: "",
    email: "",
    password: "",
    phone_number: "",
    code: "",
  });
  const [devCode, setDevCode] = useState(""); // shown in dev mode

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setError("");
    setSuccess("");
    setStep(1);
    setDevCode("");
  }, [mode]);

  // ── Employee Login ──────────────────────────────────────────────────────────
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!loginForm.email || !loginForm.password)
      return setError("请填写所有字段");

    try {
      setLoading(true);
      const data = await loginEmployee({
        email: loginForm.email.trim().toLowerCase(),
        password: loginForm.password.trim(),
      });

      if (data?.token && data?.user) {
        setAuthData({ token: data.token, user: data.user });
        if (onAuthSuccess) onAuthSuccess(data.user);
        onClose();
        navigate("/employee-dashboard");
        return;
      }
      setError(data?.message || "登录失败");
    } catch (err) {
      setError(err?.response?.data?.message || "员工登录失败");
    } finally {
      setLoading(false);
    }
  };

  // ── Employee Register Step 1: send code ────────────────────────────────────
  const handleSendCode = async (e) => {
    e.preventDefault();
    setError("");

    const { username, email, password, phone_number } = regForm;
    if (!username || !email || !password || !phone_number)
      return setError("请填写所有字段");
    if (password.length < 6) return setError("密码至少需要6位");

    try {
      setLoading(true);
      const data = await sendEmployeeVerificationCode(phone_number.trim());
      if (data?.dev_code) setDevCode(data.dev_code); // show in dev mode
      setStep(2);
      setSuccess("验证码已发送（开发模式：" + (data?.dev_code || "查看控制台") + "）");
    } catch (err) {
      setError(err?.response?.data?.message || "发送验证码失败");
    } finally {
      setLoading(false);
    }
  };

  // ── Employee Register Step 2: verify + create account ─────────────────────
  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!regForm.code) return setError("请输入验证码");

    try {
      setLoading(true);
      const data = await registerEmployee({
        username: regForm.username.trim(),
        email: regForm.email.trim().toLowerCase(),
        password: regForm.password.trim(),
        phone_number: regForm.phone_number.trim(),
        code: regForm.code.trim(),
      });

      if (data?.token && data?.user) {
        setAuthData({ token: data.token, user: data.user });
        if (onAuthSuccess) onAuthSuccess(data.user);
        onClose();
        navigate("/employee-dashboard");
        return;
      }
      setError(data?.message || "注册失败");
    } catch (err) {
      setError(err?.response?.data?.message || "员工注册失败");
    } finally {
      setLoading(false);
    }
  };

  const handleRegChange = (e) => {
    setRegForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    if (error) setError("");
  };

  return (
    <div>
      {/* Tab switcher */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
        {["login", "register"].map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            style={{
              flex: 1,
              padding: "10px",
              borderRadius: "10px",
              border: "1px solid rgba(255,255,255,0.1)",
              cursor: "pointer",
              background: mode === m ? "#a855f7" : "#253041",
              color: "#fff",
              fontWeight: 700,
              fontSize: "14px",
            }}
          >
            {m === "login" ? "员工登录" : "员工注册"}
          </button>
        ))}
      </div>

      {/* ── LOGIN FORM ── */}
      {mode === "login" && (
        <form onSubmit={handleLoginSubmit}>
          <input
            name="email"
            type="email"
            placeholder="请输入员工邮箱"
            value={loginForm.email}
            onChange={(e) => setLoginForm((p) => ({ ...p, email: e.target.value }))}
            style={inputStyle}
          />
          <input
            name="password"
            type="password"
            placeholder="请输入密码"
            value={loginForm.password}
            onChange={(e) => setLoginForm((p) => ({ ...p, password: e.target.value }))}
            style={inputStyle}
          />

          {error && (
            <div style={{ color: "#ff8ea1", marginBottom: "12px", fontSize: "14px" }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              ...btnBase,
              background: "linear-gradient(135deg, #a855f7, #7c3aed)",
              color: "#fff",
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "登录中..." : "员工登录"}
          </button>
        </form>
      )}

      {/* ── REGISTER FORM ── */}
      {mode === "register" && (
        <>
          {/* Step indicator */}
          <div
            style={{
              display: "flex",
              gap: "8px",
              marginBottom: "16px",
              alignItems: "center",
            }}
          >
            {[1, 2].map((s) => (
              <div
                key={s}
                style={{
                  flex: 1,
                  height: "4px",
                  borderRadius: "2px",
                  background: step >= s ? "#a855f7" : "rgba(255,255,255,0.15)",
                  transition: "background 0.3s",
                }}
              />
            ))}
          </div>
          <p
            style={{
              color: "rgba(255,255,255,0.5)",
              fontSize: "12px",
              marginBottom: "14px",
              textAlign: "center",
            }}
          >
            {step === 1 ? "第 1 步：填写账号信息" : "第 2 步：输入手机验证码"}
          </p>

          {step === 1 && (
            <form onSubmit={handleSendCode}>
              <input
                name="username"
                type="text"
                placeholder="请输入用户名"
                value={regForm.username}
                onChange={handleRegChange}
                style={inputStyle}
              />
              <input
                name="email"
                type="email"
                placeholder="请输入邮箱"
                value={regForm.email}
                onChange={handleRegChange}
                style={inputStyle}
              />
              <input
                name="password"
                type="password"
                placeholder="请输入密码（至少6位）"
                value={regForm.password}
                onChange={handleRegChange}
                style={inputStyle}
              />
              <input
                name="phone_number"
                type="tel"
                placeholder="请输入手机号"
                value={regForm.phone_number}
                onChange={handleRegChange}
                style={inputStyle}
              />

              {error && (
                <div style={{ color: "#ff8ea1", marginBottom: "12px", fontSize: "14px" }}>
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                style={{
                  ...btnBase,
                  background: "linear-gradient(135deg, #a855f7, #7c3aed)",
                  color: "#fff",
                  opacity: loading ? 0.7 : 1,
                  cursor: loading ? "not-allowed" : "pointer",
                }}
              >
                {loading ? "发送中..." : "发送验证码"}
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleVerifyAndRegister}>
              {devCode && (
                <div
                  style={{
                    background: "rgba(168,85,247,0.12)",
                    border: "1px solid rgba(168,85,247,0.4)",
                    borderRadius: "12px",
                    padding: "12px",
                    marginBottom: "14px",
                    textAlign: "center",
                  }}
                >
                  <p
                    style={{
                      color: "#c084fc",
                      margin: 0,
                      fontSize: "12px",
                      marginBottom: "4px",
                    }}
                  >
                    开发模式验证码
                  </p>
                  <p
                    style={{
                      color: "#fff",
                      margin: 0,
                      fontSize: "24px",
                      fontWeight: 900,
                      letterSpacing: "6px",
                    }}
                  >
                    {devCode}
                  </p>
                </div>
              )}

              <input
                name="code"
                type="text"
                placeholder="请输入6位验证码"
                value={regForm.code}
                onChange={handleRegChange}
                maxLength={6}
                style={{ ...inputStyle, textAlign: "center", letterSpacing: "6px", fontSize: "20px" }}
              />

              {success && (
                <div style={{ color: "#7df9b6", marginBottom: "12px", fontSize: "13px" }}>
                  {success}
                </div>
              )}
              {error && (
                <div style={{ color: "#ff8ea1", marginBottom: "12px", fontSize: "14px" }}>
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                style={{
                  ...btnBase,
                  background: "linear-gradient(135deg, #a855f7, #7c3aed)",
                  color: "#fff",
                  opacity: loading ? 0.7 : 1,
                  cursor: loading ? "not-allowed" : "pointer",
                }}
              >
                {loading ? "注册中..." : "完成注册"}
              </button>

              <button
                type="button"
                onClick={() => { setStep(1); setError(""); setSuccess(""); }}
                style={{
                  ...btnBase,
                  background: "transparent",
                  border: "1px solid rgba(255,255,255,0.15)",
                  color: "rgba(255,255,255,0.6)",
                  fontSize: "13px",
                  padding: "9px",
                }}
              >
                ← 返回修改
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
//  MAIN AuthModal
// ─────────────────────────────────────────────────────────────────────────────
const AuthModal = ({ show, onClose, mode, setMode, onAuthSuccess }) => {
  // "portal" = which panel: "client" | "employee"
  const [portal, setPortal] = useState("client");
  const [empMode, setEmpMode] = useState("login"); // employee sub-mode

  useEffect(() => {
    if (show) {
      setPortal("client");
      setEmpMode("login");
    }
  }, [show]);

  if (!show) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.7)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        padding: "16px",
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "440px",
          background: "linear-gradient(180deg, #111827, #0b1220)",
          color: "#fff",
          borderRadius: "20px",
          padding: "28px 26px",
          border: portal === "employee"
            ? "1px solid rgba(168,85,247,0.25)"
            : "1px solid rgba(0,234,255,0.14)",
          boxShadow: portal === "employee"
            ? "0 22px 60px rgba(168,85,247,0.15)"
            : "0 22px 60px rgba(0,0,0,0.45)",
          transition: "border 0.3s, box-shadow 0.3s",
          maxHeight: "90vh",
          overflowY: "auto",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: "20px",
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: "20px", fontWeight: 900 }}>
              {portal === "client"
                ? mode === "login" ? "用户登录" : "创建账号"
                : empMode === "login" ? "员工登录" : "员工注册"}
            </h3>
            <small style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px" }}>
              {portal === "client" ? "凌速平台 · 客户入口" : "凌速平台 · 员工入口"}
            </small>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: "transparent",
              border: "none",
              color: "#fff",
              fontSize: "22px",
              cursor: "pointer",
              lineHeight: 1,
              padding: "4px",
            }}
          >
            ×
          </button>
        </div>

        {/* Portal switcher */}
        <div
          style={{
            display: "flex",
            gap: "8px",
            marginBottom: "20px",
            padding: "4px",
            background: "rgba(255,255,255,0.05)",
            borderRadius: "14px",
          }}
        >
          <button
            type="button"
            onClick={() => setPortal("client")}
            style={{
              flex: 1,
              padding: "9px",
              borderRadius: "10px",
              border: "none",
              cursor: "pointer",
              background: portal === "client"
                ? "linear-gradient(135deg, #00eaff22, #00eaff11)"
                : "transparent",
              color: portal === "client" ? "#00eaff" : "rgba(255,255,255,0.45)",
              fontWeight: 700,
              fontSize: "13px",
              outline: portal === "client" ? "1px solid rgba(0,234,255,0.3)" : "none",
              transition: "all 0.2s",
            }}
          >
            🎮 客户入口
          </button>
          <button
            type="button"
            onClick={() => setPortal("employee")}
            style={{
              flex: 1,
              padding: "9px",
              borderRadius: "10px",
              border: "none",
              cursor: "pointer",
              background: portal === "employee"
                ? "linear-gradient(135deg, #a855f722, #7c3aed11)"
                : "transparent",
              color: portal === "employee" ? "#c084fc" : "rgba(255,255,255,0.45)",
              fontWeight: 700,
              fontSize: "13px",
              outline: portal === "employee" ? "1px solid rgba(168,85,247,0.3)" : "none",
              transition: "all 0.2s",
            }}
          >
            🧑‍💼 员工入口
          </button>
        </div>

        {/* Panel */}
        {portal === "client" ? (
          <ClientPanel
            mode={mode}
            setMode={setMode}
            onAuthSuccess={onAuthSuccess}
            onClose={onClose}
          />
        ) : (
          <EmployeePanel
            mode={empMode}
            setMode={setEmpMode}
            onAuthSuccess={onAuthSuccess}
            onClose={onClose}
          />
        )}
      </div>
    </div>
  );
};

export default AuthModal;
