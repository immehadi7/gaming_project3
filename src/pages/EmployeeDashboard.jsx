import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getUser, logout } from "../utils/auth";
import {
  fetchEmployeeStats,
  fetchAvailableOrders,
  fetchMyEmployeeOrders,
  acceptEmployeeOrder,
  updateEmployeeOrderStatus,
  toggleOnlineStatus,
  createServicePost,
  fetchMyServicePosts,
  deleteServicePost,
} from "../services/employeeService";

// ── Futuristic design tokens ───────────────────────────────────────────────
const COLORS = {
  bg: "#050816",
  card: "linear-gradient(180deg,rgba(13,23,44,0.97),rgba(8,14,28,0.97))",
  border: "rgba(0,234,255,0.1)",
  borderPurple: "rgba(168,85,247,0.2)",
  cyan: "#00eaff",
  purple: "#a855f7",
  green: "#4ade80",
  yellow: "#fbbf24",
  red: "#f87171",
  text: "rgba(255,255,255,0.65)",
};

const card = {
  borderRadius: "20px",
  padding: "22px",
  background: COLORS.card,
  border: `1px solid ${COLORS.border}`,
  boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
};

const STATUS_MAP = {
  pending: { label: "待处理", color: COLORS.yellow },
  confirmed: { label: "已确认", color: COLORS.cyan },
  in_progress: { label: "进行中", color: COLORS.purple },
  completed: { label: "已完成", color: COLORS.green },
  cancelled: { label: "已取消", color: COLORS.red },
};

const pill = (color) => ({
  display: "inline-block",
  padding: "4px 12px",
  borderRadius: "999px",
  background: `${color}18`,
  color,
  fontWeight: 700,
  fontSize: "12px",
  border: `1px solid ${color}40`,
});

// ─────────────────────────────────────────────────────────────────────────────
export default function EmployeeDashboard() {
  const navigate = useNavigate();
  const user = getUser();

  // Active tab: home | incoming | active | postbox
  const [tab, setTab] = useState("home");
  const [isOnline, setIsOnline] = useState(false);

  // Data
  const [stats, setStats] = useState(null);
  const [availableOrders, setAvailableOrders] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  const [servicePosts, setServicePosts] = useState([]);

  // Loading
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [loadingMyOrders, setLoadingMyOrders] = useState(false);
  const [loadingPosts, setLoadingPosts] = useState(false);

  // Post form
  const [postForm, setPostForm] = useState({
    title: "",
    description: "",
    image: "",
    price: "",
    category: "general",
    tags: "",
  });
  const [postMsg, setPostMsg] = useState({ type: "", text: "" });
  const [postLoading, setPostLoading] = useState(false);

  // Filters
  const [filters, setFilters] = useState({ game: "", service_type: "" });
  const [statusUpdateId, setStatusUpdateId] = useState(null);

  // Redirect if not employee
  useEffect(() => {
    if (!user || user.role !== "employee") {
      navigate("/");
    }
  }, [user, navigate]);

  // Load stats on mount
  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetchEmployeeStats();
        setStats(res?.data || null);
      } catch {
        setStats(null);
      } finally {
        setLoadingStats(false);
      }
    };
    load();
  }, []);

  // Load available orders when tab changes to "incoming"
  useEffect(() => {
    if (tab !== "incoming") return;
    const load = async () => {
      setLoadingOrders(true);
      try {
        const res = await fetchAvailableOrders(filters);
        setAvailableOrders(res?.data || []);
      } catch {
        setAvailableOrders([]);
      } finally {
        setLoadingOrders(false);
      }
    };
    load();
  }, [tab, filters]);

  // Load my orders when tab changes to "active"
  useEffect(() => {
    if (tab !== "active") return;
    const load = async () => {
      setLoadingMyOrders(true);
      try {
        const res = await fetchMyEmployeeOrders();
        setMyOrders(res?.data || []);
      } catch {
        setMyOrders([]);
      } finally {
        setLoadingMyOrders(false);
      }
    };
    load();
  }, [tab]);

  // Load service posts when tab changes to "postbox"
  useEffect(() => {
    if (tab !== "postbox") return;
    const load = async () => {
      setLoadingPosts(true);
      try {
        const res = await fetchMyServicePosts();
        setServicePosts(res?.data || []);
      } catch {
        setServicePosts([]);
      } finally {
        setLoadingPosts(false);
      }
    };
    load();
  }, [tab]);

  const handleToggleOnline = async () => {
    try {
      const res = await toggleOnlineStatus();
      setIsOnline(res?.is_online ?? !isOnline);
    } catch {
      setIsOnline((p) => !p);
    }
  };

  const handleAcceptOrder = async (id) => {
    try {
      await acceptEmployeeOrder(id);
      setAvailableOrders((p) => p.filter((o) => o._id !== id));
    } catch (err) {
      alert(err?.response?.data?.message || "接取失败");
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await updateEmployeeOrderStatus(id, { status });
      setMyOrders((p) =>
        p.map((o) => (o._id === id ? { ...o, status } : o))
      );
      setStatusUpdateId(null);
    } catch (err) {
      alert(err?.response?.data?.message || "更新失败");
    }
  };

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    setPostMsg({ type: "", text: "" });
    if (!postForm.title || !postForm.price)
      return setPostMsg({ type: "error", text: "标题和价格为必填项" });

    try {
      setPostLoading(true);
      await createServicePost({
        title: postForm.title,
        description: postForm.description,
        image: postForm.image,
        price: Number(postForm.price),
        category: postForm.category,
        tags: postForm.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      });
      setPostMsg({ type: "success", text: "✅ 服务发布成功！已显示在首页" });
      setPostForm({ title: "", description: "", image: "", price: "", category: "general", tags: "" });
      // Refresh posts list
      const res = await fetchMyServicePosts();
      setServicePosts(res?.data || []);
    } catch (err) {
      setPostMsg({ type: "error", text: err?.response?.data?.message || "发布失败" });
    } finally {
      setPostLoading(false);
    }
  };

  const handleDeletePost = async (id) => {
    if (!window.confirm("确定要删除这个服务吗？")) return;
    try {
      await deleteServicePost(id);
      setServicePosts((p) => p.filter((s) => s._id !== id));
    } catch {
      alert("删除失败");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // ── RENDER ────────────────────────────────────────────────────────────────
  return (
    <div
      style={{
        minHeight: "100vh",
        background: `radial-gradient(circle at top,rgba(168,85,247,0.07),transparent 25%),linear-gradient(180deg,${COLORS.bg} 0%,#09111f 50%,${COLORS.bg} 100%)`,
        color: "#fff",
      }}
    >
      {/* Sidebar */}
      <div style={{ display: "flex", minHeight: "100vh" }}>
        <aside
          style={{
            width: "220px",
            background: "rgba(8,14,28,0.98)",
            borderRight: "1px solid rgba(168,85,247,0.15)",
            display: "flex",
            flexDirection: "column",
            padding: "24px 16px",
            position: "sticky",
            top: 0,
            height: "100vh",
            overflowY: "auto",
            flexShrink: 0,
          }}
        >
          {/* Brand */}
          <div style={{ marginBottom: "32px" }}>
            <p style={{ color: COLORS.purple, fontSize: "11px", letterSpacing: "2px", marginBottom: "4px" }}>
              EMPLOYEE PANEL
            </p>
            <h2 style={{ fontWeight: 900, fontSize: "16px", margin: 0 }}>凌速平台</h2>
          </div>

          {/* Online toggle */}
          <div
            onClick={handleToggleOnline}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "10px 12px",
              borderRadius: "12px",
              background: isOnline ? "rgba(74,222,128,0.1)" : "rgba(255,255,255,0.04)",
              border: `1px solid ${isOnline ? "rgba(74,222,128,0.3)" : "rgba(255,255,255,0.1)"}`,
              cursor: "pointer",
              marginBottom: "24px",
              transition: "all 0.2s",
            }}
          >
            <div
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                background: isOnline ? COLORS.green : "rgba(255,255,255,0.3)",
                boxShadow: isOnline ? `0 0 8px ${COLORS.green}` : "none",
              }}
            />
            <span style={{ fontSize: "13px", fontWeight: 700 }}>
              {isOnline ? "在线" : "离线"}
            </span>
          </div>

          {/* Nav */}
          {[
            { key: "home", label: "🏠 主控台" },
            { key: "incoming", label: "📥 待接订单" },
            { key: "active", label: "📋 我的订单" },
            { key: "postbox", label: "📮 发布服务" },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              style={{
                width: "100%",
                textAlign: "left",
                padding: "11px 14px",
                borderRadius: "12px",
                border: "none",
                cursor: "pointer",
                background: tab === item.key
                  ? "linear-gradient(135deg,rgba(168,85,247,0.2),rgba(124,58,237,0.1))"
                  : "transparent",
                color: tab === item.key ? COLORS.purple : "rgba(255,255,255,0.6)",
                fontWeight: tab === item.key ? 700 : 500,
                fontSize: "14px",
                marginBottom: "4px",
                outline: tab === item.key ? `1px solid ${COLORS.borderPurple}` : "none",
                transition: "all 0.15s",
              }}
            >
              {item.label}
            </button>
          ))}

          <div style={{ flex: 1 }} />

          {/* User info */}
          <div
            style={{
              padding: "12px",
              borderRadius: "12px",
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              marginBottom: "12px",
            }}
          >
            <p style={{ margin: 0, fontWeight: 700, fontSize: "14px" }}>
              {user?.username || "员工"}
            </p>
            <p style={{ margin: 0, color: COLORS.text, fontSize: "12px" }}>
              {user?.email}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "12px",
              border: "1px solid rgba(248,113,113,0.3)",
              background: "rgba(248,113,113,0.08)",
              color: COLORS.red,
              fontWeight: 700,
              cursor: "pointer",
              fontSize: "13px",
            }}
          >
            退出登录
          </button>
        </aside>

        {/* Main content */}
        <main style={{ flex: 1, padding: "32px", overflowY: "auto" }}>

          {/* ── HOME TAB ── */}
          {tab === "home" && (
            <div>
              {/* Welcome banner */}
              <div
                style={{
                  ...card,
                  background:
                    "linear-gradient(135deg,rgba(168,85,247,0.15),rgba(124,58,237,0.08))",
                  border: "1px solid rgba(168,85,247,0.25)",
                  marginBottom: "28px",
                }}
              >
                <p style={{ color: COLORS.purple, letterSpacing: "2px", fontSize: "12px", margin: 0 }}>
                  欢迎回来
                </p>
                <h1 style={{ fontWeight: 900, fontSize: "26px", margin: "6px 0 4px" }}>
                  {user?.username || "员工"} 👋
                </h1>
                <p style={{ color: COLORS.text, margin: 0 }}>
                  凌速平台员工控制台 · 今天也要加油！
                </p>
              </div>

              {/* Stats grid */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
                  gap: "16px",
                  marginBottom: "28px",
                }}
              >
                {[
                  { label: "今日订单", value: stats?.today_orders ?? 0, color: COLORS.cyan },
                  { label: "累计收益", value: `¥${stats?.total_earnings ?? 0}`, color: COLORS.green },
                  { label: "完成率", value: `${stats?.completion_rate ?? 0}%`, color: COLORS.yellow },
                  { label: "进行中", value: stats?.active_orders ?? 0, color: COLORS.purple },
                ].map((s) => (
                  <div key={s.label} style={card}>
                    <p style={{ color: COLORS.text, fontSize: "13px", margin: "0 0 8px" }}>{s.label}</p>
                    <h2 style={{ fontWeight: 900, color: s.color, margin: 0, fontSize: "28px" }}>
                      {loadingStats ? "—" : s.value}
                    </h2>
                  </div>
                ))}
              </div>

              {/* Quick tips */}
              <div style={card}>
                <h3 style={{ fontWeight: 900, marginBottom: "16px" }}>⚡ 快速开始</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {[
                    { icon: "📥", text: "点击「待接订单」查看并接取客户订单", action: () => setTab("incoming") },
                    { icon: "📮", text: "点击「发布服务」创建你的服务卡片，自动显示在首页", action: () => setTab("postbox") },
                    { icon: "📋", text: "点击「我的订单」更新订单进度", action: () => setTab("active") },
                  ].map((tip) => (
                    <button
                      key={tip.text}
                      type="button"
                      onClick={tip.action}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        padding: "12px 16px",
                        borderRadius: "12px",
                        background: "rgba(255,255,255,0.04)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        color: "#fff",
                        cursor: "pointer",
                        textAlign: "left",
                        width: "100%",
                        transition: "background 0.15s",
                      }}
                    >
                      <span style={{ fontSize: "20px" }}>{tip.icon}</span>
                      <span style={{ fontSize: "14px", color: COLORS.text }}>{tip.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── INCOMING ORDERS TAB ── */}
          {tab === "incoming" && (
            <div>
              <h2 style={{ fontWeight: 900, marginBottom: "24px" }}>📥 待接订单</h2>

              {/* Filters */}
              <div
                style={{
                  ...card,
                  marginBottom: "20px",
                  display: "flex",
                  gap: "12px",
                  flexWrap: "wrap",
                  alignItems: "center",
                }}
              >
                {[
                  { key: "game", placeholder: "按游戏筛选" },
                  { key: "service_type", placeholder: "按服务类型筛选" },
                ].map((f) => (
                  <input
                    key={f.key}
                    type="text"
                    placeholder={f.placeholder}
                    value={filters[f.key]}
                    onChange={(e) =>
                      setFilters((p) => ({ ...p, [f.key]: e.target.value }))
                    }
                    style={{
                      padding: "9px 14px",
                      borderRadius: "10px",
                      border: "1px solid rgba(255,255,255,0.12)",
                      background: "rgba(255,255,255,0.05)",
                      color: "#fff",
                      outline: "none",
                      fontSize: "13px",
                      minWidth: "160px",
                    }}
                  />
                ))}
              </div>

              {loadingOrders ? (
                <div style={{ color: COLORS.text, textAlign: "center", padding: "40px" }}>
                  加载订单中...
                </div>
              ) : availableOrders.length === 0 ? (
                <div
                  style={{
                    ...card,
                    textAlign: "center",
                    color: COLORS.text,
                    padding: "48px",
                  }}
                >
                  暂无待接订单
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {availableOrders.map((order) => (
                    <div
                      key={order._id}
                      style={{
                        ...card,
                        border: "1px solid rgba(0,234,255,0.12)",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          flexWrap: "wrap",
                          gap: "12px",
                          marginBottom: "14px",
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 800, color: COLORS.cyan, fontSize: "15px" }}>
                            {order.game || "未指定游戏"}
                          </div>
                          <div style={{ color: COLORS.text, fontSize: "13px", marginTop: "4px" }}>
                            {order.service_type || "通用服务"}
                          </div>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                          <span style={pill(order.urgency === "urgent" ? COLORS.red : COLORS.yellow)}>
                            {order.urgency === "urgent" ? "紧急" : "普通"}
                          </span>
                          <span style={{ fontWeight: 900, fontSize: "20px", color: COLORS.green }}>
                            ¥{order.total}
                          </span>
                        </div>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          gap: "10px",
                          flexWrap: "wrap",
                          alignItems: "center",
                        }}
                      >
                        <span style={{ color: COLORS.text, fontSize: "12px" }}>
                          发布时间: {new Date(order.created_at).toLocaleString()}
                        </span>
                        <div style={{ flex: 1 }} />
                        <button
                          type="button"
                          onClick={() => handleAcceptOrder(order._id)}
                          style={{
                            padding: "9px 20px",
                            borderRadius: "10px",
                            border: "none",
                            background: "linear-gradient(135deg,#00eaff,#06b6d4)",
                            color: "#050816",
                            fontWeight: 800,
                            cursor: "pointer",
                            fontSize: "13px",
                          }}
                        >
                          接取订单
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── MY ORDERS TAB ── */}
          {tab === "active" && (
            <div>
              <h2 style={{ fontWeight: 900, marginBottom: "24px" }}>📋 我的订单</h2>

              {loadingMyOrders ? (
                <div style={{ color: COLORS.text, textAlign: "center", padding: "40px" }}>
                  加载中...
                </div>
              ) : myOrders.length === 0 ? (
                <div style={{ ...card, textAlign: "center", color: COLORS.text, padding: "48px" }}>
                  暂无订单
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {myOrders.map((order) => {
                    const s = STATUS_MAP[order.status] || { label: order.status, color: COLORS.cyan };
                    return (
                      <div key={order._id} style={card}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            flexWrap: "wrap",
                            gap: "12px",
                            marginBottom: "16px",
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 800, fontSize: "15px" }}>
                              {order.game || "订单"} · {order.service_type || "服务"}
                            </div>
                            <div style={{ color: COLORS.text, fontSize: "12px", marginTop: "4px" }}>
                              {new Date(order.created_at).toLocaleString()}
                            </div>
                          </div>
                          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                            <span style={pill(s.color)}>{s.label}</span>
                            <span style={{ fontWeight: 900, color: COLORS.green }}>
                              ¥{order.total}
                            </span>
                          </div>
                        </div>

                        {order.progress_note && (
                          <p
                            style={{
                              color: COLORS.text,
                              fontSize: "13px",
                              background: "rgba(255,255,255,0.04)",
                              padding: "8px 12px",
                              borderRadius: "8px",
                              marginBottom: "14px",
                            }}
                          >
                            备注: {order.progress_note}
                          </p>
                        )}

                        {statusUpdateId === order._id ? (
                          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                            {["in_progress", "completed", "cancelled"].map((st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => handleStatusUpdate(order._id, st)}
                                style={{
                                  padding: "8px 14px",
                                  borderRadius: "10px",
                                  border: `1px solid ${STATUS_MAP[st]?.color || COLORS.cyan}40`,
                                  background: `${STATUS_MAP[st]?.color || COLORS.cyan}15`,
                                  color: STATUS_MAP[st]?.color || COLORS.cyan,
                                  fontWeight: 700,
                                  cursor: "pointer",
                                  fontSize: "13px",
                                }}
                              >
                                {STATUS_MAP[st]?.label}
                              </button>
                            ))}
                            <button
                              type="button"
                              onClick={() => setStatusUpdateId(null)}
                              style={{
                                padding: "8px 14px",
                                borderRadius: "10px",
                                border: "1px solid rgba(255,255,255,0.1)",
                                background: "transparent",
                                color: COLORS.text,
                                cursor: "pointer",
                                fontSize: "13px",
                              }}
                            >
                              取消
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setStatusUpdateId(order._id)}
                            style={{
                              padding: "9px 18px",
                              borderRadius: "10px",
                              border: `1px solid ${COLORS.purple}40`,
                              background: `${COLORS.purple}15`,
                              color: COLORS.purple,
                              fontWeight: 700,
                              cursor: "pointer",
                              fontSize: "13px",
                            }}
                          >
                            更新状态
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── POST BOX TAB ── */}
          {tab === "postbox" && (
            <div>
              <h2 style={{ fontWeight: 900, marginBottom: "24px" }}>📮 发布服务</h2>

              {/* Create form */}
              <div style={{ ...card, marginBottom: "28px" }}>
                <h3 style={{ fontWeight: 800, marginBottom: "20px", color: COLORS.purple }}>
                  ＋ 新建服务卡片
                </h3>
                <form onSubmit={handlePostSubmit}>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "12px",
                      marginBottom: "12px",
                    }}
                  >
                    <input
                      type="text"
                      placeholder="服务标题 *"
                      value={postForm.title}
                      onChange={(e) => setPostForm((p) => ({ ...p, title: e.target.value }))}
                      style={{
                        padding: "12px 14px",
                        borderRadius: "12px",
                        border: "1px solid #374151",
                        background: "#172033",
                        color: "#fff",
                        outline: "none",
                        fontSize: "14px",
                        gridColumn: "1 / -1",
                      }}
                    />
                    <input
                      type="number"
                      placeholder="价格 (¥) *"
                      value={postForm.price}
                      onChange={(e) => setPostForm((p) => ({ ...p, price: e.target.value }))}
                      min="0"
                      style={{
                        padding: "12px 14px",
                        borderRadius: "12px",
                        border: "1px solid #374151",
                        background: "#172033",
                        color: "#fff",
                        outline: "none",
                        fontSize: "14px",
                      }}
                    />
                    <select
                      value={postForm.category}
                      onChange={(e) => setPostForm((p) => ({ ...p, category: e.target.value }))}
                      style={{
                        padding: "12px 14px",
                        borderRadius: "12px",
                        border: "1px solid #374151",
                        background: "#172033",
                        color: "#fff",
                        outline: "none",
                        fontSize: "14px",
                      }}
                    >
                      <option value="general">通用服务</option>
                      <option value="boosting">代练</option>
                      <option value="coaching">陪练</option>
                      <option value="companion">陪玩</option>
                      <option value="other">其他</option>
                    </select>
                    <input
                      type="url"
                      placeholder="图片 URL（可选）"
                      value={postForm.image}
                      onChange={(e) => setPostForm((p) => ({ ...p, image: e.target.value }))}
                      style={{
                        padding: "12px 14px",
                        borderRadius: "12px",
                        border: "1px solid #374151",
                        background: "#172033",
                        color: "#fff",
                        outline: "none",
                        fontSize: "14px",
                        gridColumn: "1 / -1",
                      }}
                    />
                    <textarea
                      placeholder="服务描述（可选）"
                      value={postForm.description}
                      onChange={(e) => setPostForm((p) => ({ ...p, description: e.target.value }))}
                      rows={3}
                      style={{
                        padding: "12px 14px",
                        borderRadius: "12px",
                        border: "1px solid #374151",
                        background: "#172033",
                        color: "#fff",
                        outline: "none",
                        fontSize: "14px",
                        gridColumn: "1 / -1",
                        resize: "vertical",
                      }}
                    />
                    <input
                      type="text"
                      placeholder="标签（用逗号分隔，如：代练,快速,王者荣耀）"
                      value={postForm.tags}
                      onChange={(e) => setPostForm((p) => ({ ...p, tags: e.target.value }))}
                      style={{
                        padding: "12px 14px",
                        borderRadius: "12px",
                        border: "1px solid #374151",
                        background: "#172033",
                        color: "#fff",
                        outline: "none",
                        fontSize: "14px",
                        gridColumn: "1 / -1",
                      }}
                    />
                  </div>

                  {postMsg.text && (
                    <div
                      style={{
                        color: postMsg.type === "error" ? COLORS.red : COLORS.green,
                        marginBottom: "12px",
                        fontSize: "14px",
                      }}
                    >
                      {postMsg.text}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={postLoading}
                    style={{
                      padding: "12px 28px",
                      borderRadius: "12px",
                      border: "none",
                      background: "linear-gradient(135deg,#a855f7,#7c3aed)",
                      color: "#fff",
                      fontWeight: 800,
                      cursor: postLoading ? "not-allowed" : "pointer",
                      opacity: postLoading ? 0.7 : 1,
                      fontSize: "14px",
                    }}
                  >
                    {postLoading ? "发布中..." : "🚀 发布服务"}
                  </button>
                </form>
              </div>

              {/* My posts list */}
              <h3 style={{ fontWeight: 900, marginBottom: "16px" }}>我的服务列表</h3>

              {loadingPosts ? (
                <div style={{ color: COLORS.text, padding: "20px" }}>加载中...</div>
              ) : servicePosts.length === 0 ? (
                <div style={{ ...card, textAlign: "center", color: COLORS.text, padding: "36px" }}>
                  暂无服务，请在上方创建
                </div>
              ) : (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))",
                    gap: "16px",
                  }}
                >
                  {servicePosts.map((post) => (
                    <div key={post._id} style={card}>
                      {post.image && (
                        <img
                          src={post.image}
                          alt={post.title}
                          style={{
                            width: "100%",
                            height: "140px",
                            objectFit: "cover",
                            borderRadius: "12px",
                            marginBottom: "14px",
                          }}
                          onError={(e) => {
                            e.target.style.display = "none";
                          }}
                        />
                      )}
                      <div style={{ fontWeight: 800, fontSize: "15px", marginBottom: "6px" }}>
                        {post.title}
                      </div>
                      <div style={{ color: COLORS.green, fontWeight: 900, fontSize: "18px", marginBottom: "8px" }}>
                        ¥{post.price}
                      </div>
                      <div style={{ color: COLORS.text, fontSize: "13px", marginBottom: "12px" }}>
                        {post.description || "暂无描述"}
                      </div>
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "12px" }}>
                        <span style={pill(COLORS.purple)}>{post.category}</span>
                        <span style={pill(post.status === "active" ? COLORS.green : COLORS.red)}>
                          {post.status === "active" ? "已发布" : "已下架"}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeletePost(post._id)}
                        style={{
                          width: "100%",
                          padding: "8px",
                          borderRadius: "10px",
                          border: "1px solid rgba(248,113,113,0.3)",
                          background: "rgba(248,113,113,0.08)",
                          color: COLORS.red,
                          fontWeight: 700,
                          cursor: "pointer",
                          fontSize: "13px",
                        }}
                      >
                        删除
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
