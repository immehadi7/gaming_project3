import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  loginUser,
  registerUser,
  loginEmployee,
  registerEmployee,
  sendEmployeeVerificationCode,
  loginSuperAdmin,
} from "../../services/authService";
import { setAuthData } from "../../utils/auth";
import "./authModal.css";

// ── Shared styles ─────────────────────────────────────────────────────────────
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
  boxSizing: "border-box",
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
//  CLIENT PANEL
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
      {/* Login / Register sub-tabs */}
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
//  EMPLOYEE PANEL
// ─────────────────────────────────────────────────────────────────────────────
function EmployeePanel({ mode, setMode, onAuthSuccess, onClose }) {
  const navigate = useNavigate();
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [step, setStep] = useState(1);
  const [regForm, setRegForm] = useState({
    username: "", email: "", password: "", phone_number: "", code: "",
  });
  const [devCode, setDevCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setError(""); setSuccess(""); setStep(1); setDevCode("");
  }, [mode]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!loginForm.email || !loginForm.password) return setError("请填写所有字段");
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
      if (data?.dev_code) setDevCode(data.dev_code);
      setStep(2);
      setSuccess("验证码已发送");
    } catch (err) {
      setError(err?.response?.data?.message || "发送验证码失败");
    } finally {
      setLoading(false);
    }
  };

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
      {/* Sub-tabs */}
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

      {mode === "login" && (
        <form onSubmit={handleLoginSubmit}>
          <input
            type="email"
            placeholder="请输入员工邮箱"
            value={loginForm.email}
            onChange={(e) => setLoginForm((p) => ({ ...p, email: e.target.value }))}
            style={inputStyle}
          />
          <input
            type="password"
            placeholder="请输入密码"
            value={loginForm.password}
            onChange={(e) => setLoginForm((p) => ({ ...p, password: e.target.value }))}
            style={inputStyle}
          />
          {error && <div style={{ color: "#ff8ea1", marginBottom: "12px", fontSize: "14px" }}>{error}</div>}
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

      {mode === "register" && (
        <>
          {/* Step progress bar */}
          <div style={{ display: "flex", gap: "8px", marginBottom: "14px" }}>
            {[1, 2].map((s) => (
              <div
                key={s}
                style={{
                  flex: 1, height: "4px", borderRadius: "2px",
                  background: step >= s ? "#a855f7" : "rgba(255,255,255,0.15)",
                  transition: "background 0.3s",
                }}
              />
            ))}
          </div>
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px", marginBottom: "14px", textAlign: "center" }}>
            {step === 1 ? "第 1 步：填写账号信息" : "第 2 步：输入手机验证码"}
          </p>

          {step === 1 && (
            <form onSubmit={handleSendCode}>
              {["username", "email", "password", "phone_number"].map((f) => (
                <input
                  key={f}
                  name={f}
                  type={f === "password" ? "password" : f === "email" ? "email" : "text"}
                  placeholder={
                    f === "username" ? "请输入用户名" :
                    f === "email" ? "请输入邮箱" :
                    f === "password" ? "请输入密码（至少6位）" : "请输入手机号"
                  }
                  value={regForm[f]}
                  onChange={handleRegChange}
                  style={inputStyle}
                />
              ))}
              {error && <div style={{ color: "#ff8ea1", marginBottom: "12px", fontSize: "14px" }}>{error}</div>}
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
                <div style={{
                  background: "rgba(168,85,247,0.12)", border: "1px solid rgba(168,85,247,0.4)",
                  borderRadius: "12px", padding: "12px", marginBottom: "14px", textAlign: "center",
                }}>
                  <p style={{ color: "#c084fc", margin: "0 0 4px", fontSize: "12px" }}>开发模式验证码</p>
                  <p style={{ color: "#fff", margin: 0, fontSize: "24px", fontWeight: 900, letterSpacing: "6px" }}>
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
              {success && <div style={{ color: "#7df9b6", marginBottom: "12px", fontSize: "13px" }}>{success}</div>}
              {error && <div style={{ color: "#ff8ea1", marginBottom: "12px", fontSize: "14px" }}>{error}</div>}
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
//  ADMIN PANEL  (Super Admin login only — no public register)
// ─────────────────────────────────────────────────────────────────────────────
function AdminPanel({ onAuthSuccess, onClose }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.email || !form.password) return setError("请填写邮箱和密码");

    try {
      setLoading(true);
      const data = await loginSuperAdmin({
        email: form.email.trim().toLowerCase(),
        password: form.password.trim(),
      });

      if (data?.token && data?.user) {
        setAuthData({ token: data.token, user: data.user });
        if (onAuthSuccess) onAuthSuccess(data.user);
        onClose();
        navigate("/admin/super");
        return;
      }
      setError(data?.message || "登录失败");
    } catch (err) {
      setError(err?.response?.data?.message || "管理员登录失败，请检查凭据");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Gold divider label */}
      <div style={{
        display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px",
      }}>
        <div style={{ flex: 1, height: "1px", background: "rgba(251,191,36,0.2)" }} />
        <span style={{ color: "#fbbf24", fontSize: "12px", fontWeight: 700, letterSpacing: "2px", whiteSpace: "nowrap" }}>
          👑 管理员专属入口
        </span>
        <div style={{ flex: 1, height: "1px", background: "rgba(251,191,36,0.2)" }} />
      </div>

      <form onSubmit={handleSubmit}>
        {/* Email */}
        <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "rgba(251,191,36,0.8)", letterSpacing: "1px", marginBottom: "8px" }}>
          管理员邮箱
        </label>
        <input
          type="email"
          placeholder="请输入管理员邮箱"
          value={form.email}
          onChange={(e) => { setForm((p) => ({ ...p, email: e.target.value })); if (error) setError(""); }}
          style={{
            ...inputStyle,
            border: "1px solid rgba(251,191,36,0.2)",
            background: "rgba(251,191,36,0.04)",
          }}
          onFocus={(e) => (e.target.style.border = "1px solid rgba(251,191,36,0.5)")}
          onBlur={(e) => (e.target.style.border = "1px solid rgba(251,191,36,0.2)")}
        />

        {/* Password */}
        <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "rgba(251,191,36,0.8)", letterSpacing: "1px", marginBottom: "8px" }}>
          管理员密码
        </label>
        <div style={{ position: "relative", marginBottom: "12px" }}>
          <input
            type={showPass ? "text" : "password"}
            placeholder="请输入密码"
            value={form.password}
            onChange={(e) => { setForm((p) => ({ ...p, password: e.target.value })); if (error) setError(""); }}
            style={{
              ...inputStyle,
              marginBottom: 0,
              paddingRight: "46px",
              border: "1px solid rgba(251,191,36,0.2)",
              background: "rgba(251,191,36,0.04)",
            }}
            onFocus={(e) => (e.target.style.border = "1px solid rgba(251,191,36,0.5)")}
            onBlur={(e) => (e.target.style.border = "1px solid rgba(251,191,36,0.2)")}
          />
          <button
            type="button"
            onClick={() => setShowPass((p) => !p)}
            style={{
              position: "absolute", right: "14px", top: "50%", transform: "translateY(-50%)",
              background: "none", border: "none", color: "rgba(255,255,255,0.4)",
              cursor: "pointer", fontSize: "14px", padding: "4px", lineHeight: 1,
            }}
          >
            {showPass ? "🙈" : "👁"}
          </button>
        </div>

        {error && (
          <div style={{
            padding: "10px 14px", borderRadius: "10px",
            background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.25)",
            color: "#f87171", fontSize: "13px", marginBottom: "14px",
          }}>
            ⚠️ {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            ...btnBase,
            background: loading
              ? "rgba(251,191,36,0.4)"
              : "linear-gradient(135deg, #fbbf24, #f59e0b)",
            color: loading ? "rgba(0,0,0,0.4)" : "#000",
            boxShadow: loading ? "none" : "0 4px 20px rgba(251,191,36,0.25)",
            opacity: 1,
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "验证中..." : "👑 进入管理控制台"}
        </button>
      </form>

      <p style={{ textAlign: "center", color: "rgba(255,255,255,0.2)", fontSize: "11px", marginTop: "8px", marginBottom: 0 }}>
        仅限授权管理员访问 · 操作均有记录
      </p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
//  MAIN AuthModal  — 3 portals: client | employee | admin
// ─────────────────────────────────────────────────────────────────────────────
const AuthModal = ({ show, onClose, mode, setMode, onAuthSuccess }) => {
  const [portal, setPortal] = useState("client");  // "client" | "employee" | "admin"
  const [empMode, setEmpMode] = useState("login");

  useEffect(() => {
    if (show) {
      setPortal("client");
      setEmpMode("login");
    }
  }, [show]);

  if (!show) return null;

  // Dynamic card border + shadow per portal
  const portalStyle = {
    client:   { border: "1px solid rgba(0,234,255,0.14)",    shadow: "0 22px 60px rgba(0,0,0,0.45)" },
    employee: { border: "1px solid rgba(168,85,247,0.25)",   shadow: "0 22px 60px rgba(168,85,247,0.15)" },
    admin:    { border: "1px solid rgba(251,191,36,0.25)",   shadow: "0 22px 60px rgba(251,191,36,0.12)" },
  };

  const headerTitle = {
    client:   mode === "login" ? "用户登录" : "创建账号",
    employee: empMode === "login" ? "员工登录" : "员工注册",
    admin:    "管理员登录",
  };

  const headerSub = {
    client:   "凌速平台 · 客户入口",
    employee: "凌速平台 · 员工入口",
    admin:    "凌速平台 · 管理控制台",
  };

  const PORTALS = [
    { key: "client",   label: "🎮 客户",   activeColor: "#00eaff",  activeBg: "rgba(0,234,255,0.08)",   activeOutline: "rgba(0,234,255,0.3)" },
    { key: "employee", label: "🧑‍💼 员工", activeColor: "#c084fc",  activeBg: "rgba(168,85,247,0.08)",  activeOutline: "rgba(168,85,247,0.3)" },
    { key: "admin",    label: "👑 管理",   activeColor: "#fbbf24",  activeBg: "rgba(251,191,36,0.08)",  activeOutline: "rgba(251,191,36,0.3)" },
  ];

  return (
    <div
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)",
        display: "flex", alignItems: "center", justifyContent: "center",
        zIndex: 9999, padding: "16px",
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
          border: portalStyle[portal].border,
          boxShadow: portalStyle[portal].shadow,
          transition: "border 0.3s, box-shadow 0.3s",
          maxHeight: "90vh",
          overflowY: "auto",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Header ── */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
          <div>
            <h3 style={{ margin: 0, fontSize: "20px", fontWeight: 900 }}>
              {headerTitle[portal]}
            </h3>
            <small style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px" }}>
              {headerSub[portal]}
            </small>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "transparent", border: "none", color: "#fff",
              fontSize: "22px", cursor: "pointer", lineHeight: 1, padding: "4px",
            }}
          >
            ×
          </button>
        </div>

        {/* ── Portal Switcher (3 tabs) ── */}
        <div style={{
          display: "flex", gap: "6px", marginBottom: "20px",
          padding: "4px", background: "rgba(255,255,255,0.05)", borderRadius: "14px",
        }}>
          {PORTALS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setPortal(p.key)}
              style={{
                flex: 1,
                padding: "9px 4px",
                borderRadius: "10px",
                border: "none",
                cursor: "pointer",
                background: portal === p.key ? p.activeBg : "transparent",
                color: portal === p.key ? p.activeColor : "rgba(255,255,255,0.4)",
                fontWeight: portal === p.key ? 700 : 500,
                fontSize: "12px",
                outline: portal === p.key ? `1px solid ${p.activeOutline}` : "none",
                transition: "all 0.2s",
                whiteSpace: "nowrap",
              }}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* ── Panel content ── */}
        {portal === "client" && (
          <ClientPanel
            mode={mode}
            setMode={setMode}
            onAuthSuccess={onAuthSuccess}
            onClose={onClose}
          />
        )}
        {portal === "employee" && (
          <EmployeePanel
            mode={empMode}
            setMode={setEmpMode}
            onAuthSuccess={onAuthSuccess}
            onClose={onClose}
          />
        )}
        {portal === "admin" && (
          <AdminPanel
            onAuthSuccess={onAuthSuccess}
            onClose={onClose}
          />
        )}
      </div>
    </div>
  );
};

export default AuthModal;
