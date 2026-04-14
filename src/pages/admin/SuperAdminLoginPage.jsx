import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginSuperAdmin } from "../../services/authService";
import { setAuthData } from "../../utils/auth";

export default function SuperAdminLoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);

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
        navigate("/admin/super");
        return;
      }
      setError(data?.message || "登录失败");
    } catch (err) {
      setError(err?.response?.data?.message || "超管登录失败，请检查凭据");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(ellipse at top, rgba(251,191,36,0.06) 0%, transparent 50%), " +
          "radial-gradient(ellipse at bottom, rgba(251,191,36,0.04) 0%, transparent 50%), " +
          "linear-gradient(180deg, #04060f 0%, #080c1a 50%, #04060f 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Grid background */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(251,191,36,0.03) 1px, transparent 1px), " +
            "linear-gradient(90deg, rgba(251,191,36,0.03) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          pointerEvents: "none",
        }}
      />

      {/* Glow orbs */}
      <div
        style={{
          position: "absolute",
          top: "-120px",
          left: "50%",
          transform: "translateX(-50%)",
          width: "500px",
          height: "300px",
          background: "radial-gradient(ellipse, rgba(251,191,36,0.08), transparent 70%)",
          pointerEvents: "none",
        }}
      />

      {/* Card */}
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          borderRadius: "24px",
          padding: "36px 30px",
          background:
            "linear-gradient(180deg, rgba(14,20,40,0.98), rgba(8,12,26,0.98))",
          border: "1px solid rgba(251,191,36,0.2)",
          boxShadow:
            "0 0 0 1px rgba(251,191,36,0.06), 0 32px 80px rgba(0,0,0,0.5), 0 0 60px rgba(251,191,36,0.05)",
          position: "relative",
          zIndex: 2,
        }}
      >
        {/* Top badge */}
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "6px 16px",
              borderRadius: "999px",
              background: "rgba(251,191,36,0.1)",
              border: "1px solid rgba(251,191,36,0.25)",
              marginBottom: "16px",
            }}
          >
            <span style={{ fontSize: "14px" }}>👑</span>
            <span
              style={{
                color: "#fbbf24",
                fontSize: "11px",
                fontWeight: 800,
                letterSpacing: "3px",
              }}
            >
              SUPER ADMIN
            </span>
          </div>

          <h1
            style={{
              fontWeight: 900,
              fontSize: "26px",
              color: "#fff",
              margin: "0 0 6px",
              letterSpacing: "-0.5px",
            }}
          >
            凌速平台
          </h1>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "13px", margin: 0 }}>
            系统控制中心 · 管理员入口
          </p>
        </div>

        {/* Divider */}
        <div
          style={{
            height: "1px",
            background:
              "linear-gradient(90deg, transparent, rgba(251,191,36,0.3), transparent)",
            marginBottom: "28px",
          }}
        />

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div style={{ marginBottom: "16px" }}>
            <label
              style={{
                display: "block",
                fontSize: "12px",
                fontWeight: 700,
                color: "rgba(251,191,36,0.8)",
                letterSpacing: "1px",
                marginBottom: "8px",
              }}
            >
              管理员邮箱
            </label>
            <input
              type="email"
              placeholder="SuperAdmin@futuristicGamingProject"
              value={form.email}
              onChange={(e) => {
                setForm((p) => ({ ...p, email: e.target.value }));
                if (error) setError("");
              }}
              style={{
                width: "100%",
                padding: "13px 16px",
                borderRadius: "12px",
                border: "1px solid rgba(255,255,255,0.1)",
                background: "rgba(255,255,255,0.04)",
                color: "#fff",
                outline: "none",
                fontSize: "14px",
                transition: "border 0.2s",
                boxSizing: "border-box",
              }}
              onFocus={(e) =>
                (e.target.style.border = "1px solid rgba(251,191,36,0.4)")
              }
              onBlur={(e) =>
                (e.target.style.border = "1px solid rgba(255,255,255,0.1)")
              }
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: "24px" }}>
            <label
              style={{
                display: "block",
                fontSize: "12px",
                fontWeight: 700,
                color: "rgba(251,191,36,0.8)",
                letterSpacing: "1px",
                marginBottom: "8px",
              }}
            >
              管理员密码
            </label>
            <div style={{ position: "relative" }}>
              <input
                type={showPass ? "text" : "password"}
                placeholder="••••••••••••••••"
                value={form.password}
                onChange={(e) => {
                  setForm((p) => ({ ...p, password: e.target.value }));
                  if (error) setError("");
                }}
                style={{
                  width: "100%",
                  padding: "13px 46px 13px 16px",
                  borderRadius: "12px",
                  border: "1px solid rgba(255,255,255,0.1)",
                  background: "rgba(255,255,255,0.04)",
                  color: "#fff",
                  outline: "none",
                  fontSize: "14px",
                  transition: "border 0.2s",
                  boxSizing: "border-box",
                }}
                onFocus={(e) =>
                  (e.target.style.border = "1px solid rgba(251,191,36,0.4)")
                }
                onBlur={(e) =>
                  (e.target.style.border = "1px solid rgba(255,255,255,0.1)")
                }
              />
              <button
                type="button"
                onClick={() => setShowPass((p) => !p)}
                style={{
                  position: "absolute",
                  right: "14px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  color: "rgba(255,255,255,0.4)",
                  cursor: "pointer",
                  fontSize: "14px",
                  padding: "4px",
                  lineHeight: 1,
                }}
              >
                {showPass ? "🙈" : "👁"}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div
              style={{
                padding: "10px 14px",
                borderRadius: "10px",
                background: "rgba(248,113,113,0.1)",
                border: "1px solid rgba(248,113,113,0.25)",
                color: "#f87171",
                fontSize: "13px",
                marginBottom: "16px",
              }}
            >
              ⚠️ {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "14px",
              borderRadius: "12px",
              border: "none",
              background: loading
                ? "rgba(251,191,36,0.4)"
                : "linear-gradient(135deg, #fbbf24, #f59e0b)",
              color: loading ? "rgba(0,0,0,0.5)" : "#000",
              fontWeight: 900,
              fontSize: "15px",
              cursor: loading ? "not-allowed" : "pointer",
              letterSpacing: "0.5px",
              boxShadow: loading ? "none" : "0 4px 20px rgba(251,191,36,0.3)",
              transition: "all 0.2s",
            }}
          >
            {loading ? "验证中..." : "👑 进入控制台"}
          </button>
        </form>

        {/* Footer hint */}
        <p
          style={{
            textAlign: "center",
            color: "rgba(255,255,255,0.2)",
            fontSize: "11px",
            marginTop: "22px",
            marginBottom: 0,
          }}
        >
          此页面仅限授权管理员访问 · 所有操作均有日志记录
        </p>
      </div>
    </div>
  );
}
