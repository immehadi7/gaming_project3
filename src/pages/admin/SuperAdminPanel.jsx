import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getUser, logout } from "../../utils/auth";
import {
  fetchAdminStats, fetchAllUsers, banUser, unbanUser, deleteUser, changeUserRole,
  fetchAllEmployees, createEmployeeAccount,
  fetchAllAdmins, createAdminAccount, deleteAdminAccount, resetAdminPassword,
  fetchAdminOrders, adminUpdateOrder, adminDeleteOrder,
  fetchAdminContactMessages, fetchRevenueReport, fetchUserGrowthReport,
} from "../../services/superAdminService";

// ── tokens ───────────────────────────────────────────────────────────────────
const C = {
  bg: "#04060f", sidebar: "rgba(6,10,22,0.98)",
  card: "linear-gradient(180deg,rgba(11,18,36,0.98),rgba(6,10,22,0.98))",
  border: "rgba(0,234,255,0.08)", borderGold: "rgba(251,191,36,0.18)",
  cyan: "#00eaff", gold: "#fbbf24", green: "#4ade80",
  red: "#f87171", purple: "#a855f7", yellow: "#fbbf24",
  text: "rgba(255,255,255,0.55)",
};
const cardSt = { borderRadius: "18px", padding: "20px", background: C.card, border: `1px solid ${C.border}`, boxShadow: "0 4px 24px rgba(0,0,0,0.3)" };
const inputSt = { padding: "9px 12px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#fff", outline: "none", fontSize: "13px" };
const Pill = ({ color, text }) => (
  <span style={{ padding: "3px 10px", borderRadius: "999px", background: `${color}18`, color, fontSize: "12px", fontWeight: 700, border: `1px solid ${color}35`, whiteSpace: "nowrap" }}>
    {text}
  </span>
);
const STATUS_LABELS = { pending:"待处理", confirmed:"已确认", in_progress:"进行中", completed:"已完成", cancelled:"已取消" };
const STATUS_COLORS = { pending:C.yellow, confirmed:C.cyan, in_progress:C.purple, completed:C.green, cancelled:C.red };

const TABS = [
  { key:"dashboard",  label:"📊 系统总览" },
  { key:"users",      label:"👥 用户管理" },
  { key:"employees",  label:"🧑‍💼 员工管理" },
  { key:"admins",     label:"🛡️ 管理员" },
  { key:"orders",     label:"📦 订单管理" },
  { key:"messages",   label:"📩 消息中心" },
  { key:"reports",    label:"🧾 数据报表" },
];

// ─────────────────────────────────────────────────────────────────────────────
export default function SuperAdminPanel() {
  const navigate = useNavigate();
  const user = getUser();
  const isSuperAdmin = user?.role === "super_admin";

  const [tab, setTab] = useState("dashboard");

  // dashboard
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  // users
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(false);

  // employees
  const [employees, setEmployees] = useState([]);
  const [loadingEmp, setLoadingEmp] = useState(false);
  const [empForm, setEmpForm] = useState({ username:"", email:"", password:"", phone_number:"" });
  const [empMsg, setEmpMsg] = useState({ type:"", text:"" });
  const [showEmpForm, setShowEmpForm] = useState(false);
  const [creatingEmp, setCreatingEmp] = useState(false);

  // admins
  const [admins, setAdmins] = useState([]);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [adminForm, setAdminForm] = useState({ username:"", email:"", password:"" });
  const [adminMsg, setAdminMsg] = useState({ type:"", text:"" });
  const [showAdminForm, setShowAdminForm] = useState(false);
  const [creatingAdmin, setCreatingAdmin] = useState(false);
  const [resetPassId, setResetPassId] = useState(null);
  const [resetPassVal, setResetPassVal] = useState("");

  // orders
  const [orders, setOrders] = useState([]);
  const [orderFilter, setOrderFilter] = useState({ status:"" });
  const [loadingOrders, setLoadingOrders] = useState(false);

  // messages
  const [messages, setMessages] = useState([]);
  const [loadingMsgs, setLoadingMsgs] = useState(false);

  // reports
  const [revenueData, setRevenueData] = useState([]);
  const [growthData, setGrowthData] = useState([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [reportPeriod, setReportPeriod] = useState("monthly");

  // auth guard
  useEffect(() => {
    if (!user || (user.role !== "super_admin" && user.role !== "admin")) navigate("/");
  }, [user, navigate]);

  // load dashboard stats once
  useEffect(() => {
    fetchAdminStats()
      .then((r) => setStats(r?.data || null))
      .catch(() => setStats(null))
      .finally(() => setLoadingStats(false));
  }, []);

  // tab-based loading
  useEffect(() => {
    if (tab === "users") loadUsers();
    if (tab === "employees") loadEmployees();
    if (tab === "admins") loadAdmins();
    if (tab === "orders") loadOrders();
    if (tab === "messages") loadMessages();
    if (tab === "reports") loadReports();
  }, [tab]);

  const loadUsers = async () => {
    setLoadingUsers(true);
    const p = {};
    if (userSearch) p.search = userSearch;
    if (userRoleFilter) p.role = userRoleFilter;
    fetchAllUsers(p).then((r) => setUsers(r?.data || [])).catch(() => setUsers([])).finally(() => setLoadingUsers(false));
  };

  const loadEmployees = () => {
    setLoadingEmp(true);
    fetchAllEmployees().then((r) => setEmployees(r?.data || [])).catch(() => setEmployees([])).finally(() => setLoadingEmp(false));
  };

  const loadAdmins = () => {
    setLoadingAdmins(true);
    fetchAllAdmins().then((r) => setAdmins(r?.data || [])).catch(() => setAdmins([])).finally(() => setLoadingAdmins(false));
  };

  const loadOrders = () => {
    setLoadingOrders(true);
    fetchAdminOrders(orderFilter.status ? { status: orderFilter.status } : {})
      .then((r) => setOrders(r?.data || [])).catch(() => setOrders([])).finally(() => setLoadingOrders(false));
  };

  const loadMessages = () => {
    setLoadingMsgs(true);
    fetchAdminContactMessages().then((r) => setMessages(r?.data || [])).catch(() => setMessages([])).finally(() => setLoadingMsgs(false));
  };

  const loadReports = () => {
    setLoadingReports(true);
    Promise.all([fetchRevenueReport(reportPeriod), fetchUserGrowthReport()])
      .then(([rev, g]) => { setRevenueData(rev?.data || []); setGrowthData(g?.data || []); })
      .catch(() => {})
      .finally(() => setLoadingReports(false));
  };

  // user actions
  const handleBan = async (id, active) => {
    try { active ? await banUser(id) : await unbanUser(id); setUsers((p) => p.map((u) => u._id === id ? { ...u, is_active: !active } : u)); }
    catch (e) { alert(e?.response?.data?.message || "操作失败"); }
  };
  const handleDeleteUser = async (id) => {
    if (!window.confirm("确认删除？")) return;
    try { await deleteUser(id); setUsers((p) => p.filter((u) => u._id !== id)); }
    catch (e) { alert(e?.response?.data?.message || "删除失败"); }
  };
  const handleRoleChange = async (id, role) => {
    try { await changeUserRole(id, role); setUsers((p) => p.map((u) => u._id === id ? { ...u, role } : u)); }
    catch (e) { alert(e?.response?.data?.message || "更改失败"); }
  };

  // employee create
  const handleCreateEmp = async (e) => {
    e.preventDefault(); setEmpMsg({ type:"", text:"" });
    if (!empForm.username || !empForm.email || !empForm.password)
      return setEmpMsg({ type:"error", text:"用户名、邮箱和密码为必填项" });
    setCreatingEmp(true);
    try {
      await createEmployeeAccount(empForm);
      setEmpMsg({ type:"success", text:"✅ 员工账号已创建" });
      setEmpForm({ username:"", email:"", password:"", phone_number:"" });
      setShowEmpForm(false); loadEmployees();
    } catch (e) { setEmpMsg({ type:"error", text: e?.response?.data?.message || "创建失败" }); }
    finally { setCreatingEmp(false); }
  };

  // admin create
  const handleCreateAdmin = async (e) => {
    e.preventDefault(); setAdminMsg({ type:"", text:"" });
    if (!adminForm.username || !adminForm.email || !adminForm.password)
      return setAdminMsg({ type:"error", text:"用户名、邮箱和密码为必填项" });
    if (adminForm.password.length < 6)
      return setAdminMsg({ type:"error", text:"密码至少需要6位" });
    setCreatingAdmin(true);
    try {
      await createAdminAccount(adminForm);
      setAdminMsg({ type:"success", text:`✅ 管理员账号 "${adminForm.username}" 已创建，可通过管理员入口登录` });
      setAdminForm({ username:"", email:"", password:"" });
      setShowAdminForm(false); loadAdmins();
    } catch (e) { setAdminMsg({ type:"error", text: e?.response?.data?.message || "创建失败" }); }
    finally { setCreatingAdmin(false); }
  };

  const handleDeleteAdmin = async (id) => {
    if (!window.confirm("确认删除该管理员账号？")) return;
    try { await deleteAdminAccount(id); setAdmins((p) => p.filter((a) => a._id !== id)); }
    catch (e) { alert(e?.response?.data?.message || "删除失败"); }
  };

  const handleResetPass = async (id) => {
    if (!resetPassVal || resetPassVal.length < 6) return alert("密码至少需要6位");
    try {
      await resetAdminPassword(id, resetPassVal);
      alert("✅ 密码已重置");
      setResetPassId(null); setResetPassVal("");
    } catch (e) { alert(e?.response?.data?.message || "重置失败"); }
  };

  // order actions
  const handleOrderStatus = async (id, status) => {
    try { await adminUpdateOrder(id, { status }); setOrders((p) => p.map((o) => o._id === id ? { ...o, status } : o)); }
    catch (e) { alert(e?.response?.data?.message || "更新失败"); }
  };
  const handleDeleteOrder = async (id) => {
    if (!window.confirm("确认删除？")) return;
    try { await adminDeleteOrder(id); setOrders((p) => p.filter((o) => o._id !== id)); }
    catch (e) { alert(e?.response?.data?.message || "删除失败"); }
  };

  const handleLogout = () => { logout(); navigate("/"); };

  const TableHead = ({ cols }) => (
    <thead>
      <tr style={{ background: "rgba(255,255,255,0.03)" }}>
        {cols.map((h) => (
          <th key={h} style={{ padding:"10px 12px", textAlign:"left", color:C.text, borderBottom:`1px solid ${C.border}`, whiteSpace:"nowrap", fontWeight:600, fontSize:"12px" }}>{h}</th>
        ))}
      </tr>
    </thead>
  );

  // ── render ────────────────────────────────────────────────────────────────
  return (
    <div style={{ display:"flex", minHeight:"100vh", background:C.bg, color:"#fff" }}>

      {/* SIDEBAR */}
      <aside style={{ width:"220px", background:C.sidebar, borderRight:`1px solid ${C.borderGold}`, display:"flex", flexDirection:"column", padding:"24px 14px", position:"sticky", top:0, height:"100vh", overflowY:"auto", flexShrink:0 }}>
        <div style={{ marginBottom:"24px" }}>
          <p style={{ color:C.gold, fontSize:"10px", letterSpacing:"3px", margin:"0 0 4px" }}>SUPER ADMIN</p>
          <h2 style={{ fontWeight:900, fontSize:"16px", margin:0 }}>凌速平台</h2>
          <p style={{ color:C.text, fontSize:"11px", margin:"4px 0 0" }}>系统控制中心</p>
        </div>

        <div style={{ padding:"10px 12px", borderRadius:"12px", background:"rgba(251,191,36,0.07)", border:`1px solid ${C.borderGold}`, marginBottom:"20px" }}>
          <p style={{ margin:0, fontWeight:800, fontSize:"13px", color:C.gold }}>{user?.username || "Admin"}</p>
          <p style={{ margin:0, color:C.text, fontSize:"11px" }}>{isSuperAdmin ? "超级管理员" : "管理员"}</p>
        </div>

        {TABS.filter((t) => isSuperAdmin || t.key !== "admins").map((t) => (
          <button key={t.key} type="button" onClick={() => setTab(t.key)} style={{ width:"100%", textAlign:"left", padding:"10px 12px", borderRadius:"10px", border:"none", cursor:"pointer", background: tab===t.key ? "rgba(251,191,36,0.1)" : "transparent", color: tab===t.key ? C.gold : C.text, fontWeight: tab===t.key ? 700 : 500, fontSize:"13px", marginBottom:"2px", outline: tab===t.key ? `1px solid ${C.borderGold}` : "none", transition:"all 0.15s" }}>
            {t.label}
          </button>
        ))}

        <div style={{ flex:1 }} />
        <button type="button" onClick={handleLogout} style={{ width:"100%", padding:"10px", borderRadius:"10px", border:`1px solid rgba(248,113,113,0.3)`, background:"rgba(248,113,113,0.06)", color:C.red, fontWeight:700, cursor:"pointer", fontSize:"12px" }}>
          退出登录
        </button>
      </aside>

      {/* MAIN */}
      <main style={{ flex:1, padding:"28px", overflowY:"auto" }}>

        {/* ── DASHBOARD ── */}
        {tab === "dashboard" && (
          <div>
            <h2 style={{ fontWeight:900, marginBottom:"6px" }}>📊 系统总览</h2>
            <p style={{ color:C.text, marginBottom:"24px" }}>实时平台运营数据</p>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))", gap:"14px", marginBottom:"28px" }}>
              {[
                { label:"总订单数", value:stats?.total_orders??0, color:C.cyan },
                { label:"今日订单", value:stats?.today_orders??0, color:C.gold },
                { label:"总收入",   value:`¥${stats?.total_revenue??0}`, color:C.green },
                { label:"活跃用户", value:stats?.active_users??0, color:C.purple },
                { label:"在线员工", value:stats?.online_employees??0, color:C.cyan },
                { label:"注册用户", value:stats?.total_users??0, color:C.text },
              ].map((s) => (
                <div key={s.label} style={cardSt}>
                  <p style={{ color:C.text, fontSize:"12px", margin:"0 0 8px" }}>{s.label}</p>
                  <h2 style={{ fontWeight:900, color:s.color, margin:0, fontSize:"24px" }}>
                    {loadingStats ? "—" : s.value}
                  </h2>
                </div>
              ))}
            </div>
            {stats?.order_trend?.length > 0 && (
              <div style={cardSt}>
                <h3 style={{ fontWeight:800, marginBottom:"14px", color:C.gold }}>📈 近7天订单趋势</h3>
                <div style={{ overflowX:"auto" }}>
                  <table style={{ width:"100%", borderCollapse:"collapse", fontSize:"13px" }}>
                    <TableHead cols={["日期","订单数","收入"]} />
                    <tbody>
                      {stats.order_trend.map((r) => (
                        <tr key={r._id} style={{ borderBottom:`1px solid ${C.border}` }}>
                          <td style={{ padding:"8px 12px" }}>{r._id}</td>
                          <td style={{ padding:"8px 12px", color:C.cyan }}>{r.count}</td>
                          <td style={{ padding:"8px 12px", color:C.green }}>¥{r.revenue}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── USERS ── */}
        {tab === "users" && (
          <div>
            <h2 style={{ fontWeight:900, marginBottom:"20px" }}>👥 用户管理</h2>
            <div style={{ ...cardSt, display:"flex", gap:"10px", flexWrap:"wrap", marginBottom:"16px", alignItems:"center" }}>
              <input type="text" placeholder="搜索用户名/邮箱" value={userSearch} onChange={(e) => setUserSearch(e.target.value)} style={{ ...inputSt, minWidth:"180px" }} />
              <select value={userRoleFilter} onChange={(e) => setUserRoleFilter(e.target.value)} style={inputSt}>
                <option value="">全部角色</option>
                <option value="client">客户</option>
                <option value="employee">员工</option>
                <option value="admin">管理员</option>
              </select>
              <button type="button" onClick={loadUsers} style={{ padding:"9px 18px", borderRadius:"10px", border:"none", background:C.gold, color:"#000", fontWeight:700, cursor:"pointer", fontSize:"13px" }}>搜索</button>
            </div>
            {loadingUsers ? <p style={{ color:C.text }}>加载中...</p> : (
              <div style={{ overflowX:"auto" }}>
                <table style={{ width:"100%", borderCollapse:"collapse", fontSize:"13px" }}>
                  <TableHead cols={["用户名","邮箱","角色","状态","注册时间","操作"]} />
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id} style={{ borderBottom:`1px solid ${C.border}` }}>
                        <td style={{ padding:"10px 12px", fontWeight:700 }}>{u.username}</td>
                        <td style={{ padding:"10px 12px", color:C.text }}>{u.email}</td>
                        <td style={{ padding:"10px 12px" }}>
                          <select value={u.role} onChange={(e) => handleRoleChange(u._id, e.target.value)} style={{ ...inputSt, padding:"4px 8px", fontSize:"12px" }}>
                            <option value="client">客户</option>
                            <option value="employee">员工</option>
                            <option value="admin">管理员</option>
                          </select>
                        </td>
                        <td style={{ padding:"10px 12px" }}><Pill color={u.is_active ? C.green : C.red} text={u.is_active ? "正常" : "已禁用"} /></td>
                        <td style={{ padding:"10px 12px", color:C.text }}>{u.created_at ? new Date(u.created_at).toLocaleDateString("zh-CN") : "—"}</td>
                        <td style={{ padding:"10px 12px" }}>
                          <div style={{ display:"flex", gap:"6px" }}>
                            <button type="button" onClick={() => handleBan(u._id, u.is_active)} style={{ padding:"5px 10px", borderRadius:"8px", border:`1px solid ${u.is_active ? C.yellow : C.green}40`, background:`${u.is_active ? C.yellow : C.green}12`, color:u.is_active ? C.yellow : C.green, cursor:"pointer", fontSize:"12px", fontWeight:700 }}>{u.is_active ? "禁用" : "启用"}</button>
                            {isSuperAdmin && <button type="button" onClick={() => handleDeleteUser(u._id)} style={{ padding:"5px 10px", borderRadius:"8px", border:`1px solid ${C.red}40`, background:`${C.red}12`, color:C.red, cursor:"pointer", fontSize:"12px", fontWeight:700 }}>删除</button>}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {users.length === 0 && <tr><td colSpan={6} style={{ padding:"32px", textAlign:"center", color:C.text }}>暂无数据</td></tr>}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── EMPLOYEES ── */}
        {tab === "employees" && (
          <div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"20px", flexWrap:"wrap", gap:"12px" }}>
              <h2 style={{ fontWeight:900, margin:0 }}>🧑‍💼 员工管理</h2>
              {isSuperAdmin && (
                <button type="button" onClick={() => { setShowEmpForm(!showEmpForm); setEmpMsg({ type:"", text:"" }); }} style={{ padding:"10px 20px", borderRadius:"10px", border:"none", background:C.gold, color:"#000", fontWeight:800, cursor:"pointer", fontSize:"13px" }}>
                  {showEmpForm ? "取消" : "+ 创建员工账号"}
                </button>
              )}
            </div>
            {showEmpForm && (
              <div style={{ ...cardSt, marginBottom:"20px", border:`1px solid ${C.borderGold}` }}>
                <h3 style={{ fontWeight:800, marginBottom:"16px", color:C.gold }}>创建员工账号</h3>
                <form onSubmit={handleCreateEmp}>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"12px", marginBottom:"12px" }}>
                    {[{k:"username",ph:"用户名 *",t:"text"},{k:"email",ph:"邮箱 *",t:"email"},{k:"password",ph:"密码 *",t:"password"},{k:"phone_number",ph:"手机号（可选）",t:"tel"}].map((f) => (
                      <input key={f.k} type={f.t} placeholder={f.ph} value={empForm[f.k]} onChange={(e) => setEmpForm((p) => ({ ...p, [f.k]: e.target.value }))} style={{ ...inputSt, padding:"11px 14px" }} />
                    ))}
                  </div>
                  {empMsg.text && <p style={{ color: empMsg.type==="error" ? C.red : C.green, marginBottom:"12px", fontSize:"13px" }}>{empMsg.text}</p>}
                  <button type="submit" disabled={creatingEmp} style={{ padding:"10px 24px", borderRadius:"10px", border:"none", background:C.gold, color:"#000", fontWeight:800, cursor:creatingEmp?"not-allowed":"pointer", opacity:creatingEmp?0.7:1, fontSize:"13px" }}>
                    {creatingEmp ? "创建中..." : "确认创建"}
                  </button>
                </form>
              </div>
            )}
            {loadingEmp ? <p style={{ color:C.text }}>加载中...</p> : (
              <div style={{ overflowX:"auto" }}>
                <table style={{ width:"100%", borderCollapse:"collapse", fontSize:"13px" }}>
                  <TableHead cols={["用户名","邮箱","手机","状态","已接单","已完成","注册时间"]} />
                  <tbody>
                    {employees.map((emp) => (
                      <tr key={emp._id} style={{ borderBottom:`1px solid ${C.border}` }}>
                        <td style={{ padding:"10px 12px", fontWeight:700 }}>{emp.username}</td>
                        <td style={{ padding:"10px 12px", color:C.text }}>{emp.email}</td>
                        <td style={{ padding:"10px 12px", color:C.text }}>{emp.phone_number||"—"}</td>
                        <td style={{ padding:"10px 12px" }}><Pill color={emp.is_online ? C.green : C.text} text={emp.is_online ? "在线" : "离线"} /></td>
                        <td style={{ padding:"10px 12px", color:C.cyan }}>{emp.assigned_orders??0}</td>
                        <td style={{ padding:"10px 12px", color:C.green }}>{emp.completed_orders??0}</td>
                        <td style={{ padding:"10px 12px", color:C.text }}>{emp.created_at ? new Date(emp.created_at).toLocaleDateString("zh-CN") : "—"}</td>
                      </tr>
                    ))}
                    {employees.length === 0 && <tr><td colSpan={7} style={{ padding:"32px", textAlign:"center", color:C.text }}>暂无员工</td></tr>}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── ADMINS (super_admin only) ── */}
        {tab === "admins" && isSuperAdmin && (
          <div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"20px", flexWrap:"wrap", gap:"12px" }}>
              <div>
                <h2 style={{ fontWeight:900, margin:"0 0 4px" }}>🛡️ 管理员账号</h2>
                <p style={{ color:C.text, margin:0, fontSize:"13px" }}>创建可通过「👑 管理」入口登录的管理员账号</p>
              </div>
              <button type="button" onClick={() => { setShowAdminForm(!showAdminForm); setAdminMsg({ type:"", text:"" }); }} style={{ padding:"10px 22px", borderRadius:"12px", border:`1px solid ${C.borderGold}`, background:"rgba(251,191,36,0.1)", color:C.gold, fontWeight:800, cursor:"pointer", fontSize:"13px" }}>
                {showAdminForm ? "取消" : "👑 + 新建管理员"}
              </button>
            </div>

            {/* Create admin form */}
            {showAdminForm && (
              <div style={{ ...cardSt, marginBottom:"22px", border:`1px solid rgba(251,191,36,0.3)`, background:"linear-gradient(180deg,rgba(251,191,36,0.06),rgba(6,10,22,0.98))" }}>
                <h3 style={{ fontWeight:800, marginBottom:"6px", color:C.gold }}>👑 创建管理员账号</h3>
                <p style={{ color:C.text, fontSize:"13px", marginBottom:"18px" }}>创建后该账号可使用下方凭据通过首页「👑 管理」入口登录，并访问管理控制台。</p>
                <form onSubmit={handleCreateAdmin}>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"12px", marginBottom:"14px" }}>
                    <div>
                      <label style={{ display:"block", fontSize:"12px", color:"rgba(251,191,36,0.7)", fontWeight:700, marginBottom:"6px", letterSpacing:"1px" }}>用户名 *</label>
                      <input type="text" placeholder="管理员用户名" value={adminForm.username} onChange={(e) => setAdminForm((p) => ({ ...p, username: e.target.value }))} style={{ ...inputSt, width:"100%", padding:"11px 14px", border:"1px solid rgba(251,191,36,0.2)", background:"rgba(251,191,36,0.04)" }} />
                    </div>
                    <div>
                      <label style={{ display:"block", fontSize:"12px", color:"rgba(251,191,36,0.7)", fontWeight:700, marginBottom:"6px", letterSpacing:"1px" }}>邮箱 *</label>
                      <input type="email" placeholder="管理员邮箱" value={adminForm.email} onChange={(e) => setAdminForm((p) => ({ ...p, email: e.target.value }))} style={{ ...inputSt, width:"100%", padding:"11px 14px", border:"1px solid rgba(251,191,36,0.2)", background:"rgba(251,191,36,0.04)" }} />
                    </div>
                    <div>
                      <label style={{ display:"block", fontSize:"12px", color:"rgba(251,191,36,0.7)", fontWeight:700, marginBottom:"6px", letterSpacing:"1px" }}>密码 * （最少6位）</label>
                      <input type="password" placeholder="设置密码" value={adminForm.password} onChange={(e) => setAdminForm((p) => ({ ...p, password: e.target.value }))} style={{ ...inputSt, width:"100%", padding:"11px 14px", border:"1px solid rgba(251,191,36,0.2)", background:"rgba(251,191,36,0.04)" }} />
                    </div>
                  </div>
                  {adminMsg.text && (
                    <div style={{ padding:"10px 14px", borderRadius:"10px", background: adminMsg.type==="error" ? "rgba(248,113,113,0.1)" : "rgba(74,222,128,0.1)", border:`1px solid ${adminMsg.type==="error" ? "rgba(248,113,113,0.3)" : "rgba(74,222,128,0.3)"}`, color: adminMsg.type==="error" ? C.red : C.green, fontSize:"13px", marginBottom:"14px" }}>
                      {adminMsg.text}
                    </div>
                  )}
                  <button type="submit" disabled={creatingAdmin} style={{ padding:"11px 28px", borderRadius:"12px", border:"none", background:"linear-gradient(135deg,#fbbf24,#f59e0b)", color:"#000", fontWeight:900, cursor:creatingAdmin?"not-allowed":"pointer", opacity:creatingAdmin?0.7:1, fontSize:"14px", boxShadow:"0 4px 16px rgba(251,191,36,0.25)" }}>
                    {creatingAdmin ? "创建中..." : "👑 确认创建管理员"}
                  </button>
                </form>
              </div>
            )}

            {/* Admins list */}
            {loadingAdmins ? <p style={{ color:C.text }}>加载中...</p> : (
              <div style={{ display:"flex", flexDirection:"column", gap:"12px" }}>
                {admins.map((a) => (
                  <div key={a._id} style={{ ...cardSt, border:`1px solid ${a.role==="super_admin" ? "rgba(251,191,36,0.3)" : C.border}`, display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:"12px" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:"14px" }}>
                      <div style={{ width:"40px", height:"40px", borderRadius:"50%", background:"rgba(251,191,36,0.12)", border:`1px solid ${C.borderGold}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"18px" }}>
                        {a.role === "super_admin" ? "👑" : "🛡️"}
                      </div>
                      <div>
                        <p style={{ margin:0, fontWeight:800, fontSize:"15px" }}>{a.username}</p>
                        <p style={{ margin:0, color:C.text, fontSize:"13px" }}>{a.email}</p>
                        <p style={{ margin:"4px 0 0", fontSize:"11px", color: a.role==="super_admin" ? C.gold : C.purple }}>
                          {a.role === "super_admin" ? "超级管理员（系统账号）" : "管理员"}
                        </p>
                      </div>
                    </div>
                    <div style={{ display:"flex", gap:"8px", alignItems:"center", flexWrap:"wrap" }}>
                      <Pill color={a.is_active ? C.green : C.red} text={a.is_active ? "正常" : "已禁用"} />
                      <span style={{ color:C.text, fontSize:"12px" }}>
                        {a.created_at ? new Date(a.created_at).toLocaleDateString("zh-CN") : "—"}
                      </span>
                      {a.role !== "super_admin" && (
                        <>
                          {/* Reset password inline */}
                          {resetPassId === a._id ? (
                            <div style={{ display:"flex", gap:"6px", alignItems:"center" }}>
                              <input type="password" placeholder="新密码" value={resetPassVal} onChange={(e) => setResetPassVal(e.target.value)} style={{ ...inputSt, padding:"6px 10px", fontSize:"12px", width:"120px" }} />
                              <button type="button" onClick={() => handleResetPass(a._id)} style={{ padding:"6px 12px", borderRadius:"8px", border:"none", background:C.gold, color:"#000", fontWeight:700, cursor:"pointer", fontSize:"12px" }}>确认</button>
                              <button type="button" onClick={() => { setResetPassId(null); setResetPassVal(""); }} style={{ padding:"6px 12px", borderRadius:"8px", border:`1px solid rgba(255,255,255,0.1)`, background:"transparent", color:C.text, cursor:"pointer", fontSize:"12px" }}>取消</button>
                            </div>
                          ) : (
                            <button type="button" onClick={() => { setResetPassId(a._id); setResetPassVal(""); }} style={{ padding:"6px 12px", borderRadius:"8px", border:`1px solid rgba(251,191,36,0.3)`, background:"rgba(251,191,36,0.08)", color:C.gold, cursor:"pointer", fontSize:"12px", fontWeight:700 }}>重置密码</button>
                          )}
                          <button type="button" onClick={() => handleDeleteAdmin(a._id)} style={{ padding:"6px 12px", borderRadius:"8px", border:`1px solid ${C.red}40`, background:`${C.red}10`, color:C.red, cursor:"pointer", fontSize:"12px", fontWeight:700 }}>删除</button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
                {admins.length === 0 && (
                  <div style={{ ...cardSt, textAlign:"center", color:C.text, padding:"48px" }}>暂无管理员账号，请点击上方「新建管理员」</div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── ORDERS ── */}
        {tab === "orders" && (
          <div>
            <h2 style={{ fontWeight:900, marginBottom:"20px" }}>📦 订单管理</h2>
            <div style={{ ...cardSt, display:"flex", gap:"10px", marginBottom:"16px", flexWrap:"wrap", alignItems:"center" }}>
              <select value={orderFilter.status} onChange={(e) => setOrderFilter({ status:e.target.value })} style={inputSt}>
                <option value="">全部状态</option>
                {Object.entries(STATUS_LABELS).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <button type="button" onClick={loadOrders} style={{ padding:"9px 18px", borderRadius:"10px", border:"none", background:C.gold, color:"#000", fontWeight:700, cursor:"pointer", fontSize:"13px" }}>筛选</button>
            </div>
            {loadingOrders ? <p style={{ color:C.text }}>加载中...</p> : (
              <div style={{ overflowX:"auto" }}>
                <table style={{ width:"100%", borderCollapse:"collapse", fontSize:"13px" }}>
                  <TableHead cols={["客户","员工","游戏","金额","状态","更改","时间","删除"]} />
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o._id} style={{ borderBottom:`1px solid ${C.border}` }}>
                        <td style={{ padding:"10px 12px" }}>{o.client_id?.username||"—"}</td>
                        <td style={{ padding:"10px 12px", color:C.text }}>{o.employee_id?.username||"未分配"}</td>
                        <td style={{ padding:"10px 12px" }}>{o.game||"—"}</td>
                        <td style={{ padding:"10px 12px", color:C.green, fontWeight:700 }}>¥{o.total}</td>
                        <td style={{ padding:"10px 12px" }}><Pill color={STATUS_COLORS[o.status]||C.text} text={STATUS_LABELS[o.status]||o.status} /></td>
                        <td style={{ padding:"10px 12px" }}>
                          <select value={o.status} onChange={(e) => handleOrderStatus(o._id, e.target.value)} style={{ ...inputSt, padding:"4px 8px", fontSize:"12px" }}>
                            {Object.entries(STATUS_LABELS).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
                          </select>
                        </td>
                        <td style={{ padding:"10px 12px", color:C.text }}>{o.created_at ? new Date(o.created_at).toLocaleDateString("zh-CN") : "—"}</td>
                        <td style={{ padding:"10px 12px" }}>
                          {isSuperAdmin && <button type="button" onClick={() => handleDeleteOrder(o._id)} style={{ padding:"5px 10px", borderRadius:"8px", border:`1px solid ${C.red}40`, background:`${C.red}12`, color:C.red, cursor:"pointer", fontSize:"12px", fontWeight:700 }}>删除</button>}
                        </td>
                      </tr>
                    ))}
                    {orders.length === 0 && <tr><td colSpan={8} style={{ padding:"32px", textAlign:"center", color:C.text }}>暂无订单</td></tr>}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── MESSAGES ── */}
        {tab === "messages" && (
          <div>
            <h2 style={{ fontWeight:900, marginBottom:"20px" }}>📩 消息中心</h2>
            {loadingMsgs ? <p style={{ color:C.text }}>加载中...</p> : messages.length === 0 ? (
              <div style={{ ...cardSt, textAlign:"center", color:C.text, padding:"48px" }}>暂无联系消息</div>
            ) : (
              <div style={{ display:"flex", flexDirection:"column", gap:"12px" }}>
                {messages.map((m) => (
                  <div key={m._id} style={cardSt}>
                    <div style={{ display:"flex", justifyContent:"space-between", flexWrap:"wrap", gap:"10px", marginBottom:"8px" }}>
                      <div>
                        <span style={{ fontWeight:800 }}>{m.name}</span>
                        <span style={{ color:C.text, fontSize:"13px", marginLeft:"10px" }}>{m.email}</span>
                      </div>
                      <div style={{ display:"flex", gap:"8px", alignItems:"center" }}>
                        <Pill color={m.status==="new"?C.yellow:m.status==="read"?C.cyan:C.green} text={m.status==="new"?"新消息":m.status==="read"?"已查看":"已回复"} />
                        <span style={{ color:C.text, fontSize:"12px" }}>{m.created_at ? new Date(m.created_at).toLocaleString("zh-CN") : "—"}</span>
                      </div>
                    </div>
                    <p style={{ color:"rgba(255,255,255,0.8)", fontSize:"14px", margin:0 }}>{m.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── REPORTS ── */}
        {tab === "reports" && (
          <div>
            <h2 style={{ fontWeight:900, marginBottom:"20px" }}>🧾 数据报表</h2>
            <div style={{ ...cardSt, display:"flex", gap:"10px", marginBottom:"20px", flexWrap:"wrap", alignItems:"center" }}>
              <select value={reportPeriod} onChange={(e) => setReportPeriod(e.target.value)} style={inputSt}>
                <option value="monthly">月度</option>
                <option value="daily">日度</option>
              </select>
              <button type="button" onClick={loadReports} style={{ padding:"9px 18px", borderRadius:"10px", border:"none", background:C.gold, color:"#000", fontWeight:700, cursor:"pointer", fontSize:"13px" }}>刷新</button>
            </div>
            {loadingReports ? <p style={{ color:C.text }}>生成中...</p> : (
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"20px" }}>
                <div style={cardSt}>
                  <h3 style={{ fontWeight:800, marginBottom:"14px", color:C.green }}>💰 收入报表</h3>
                  {revenueData.length === 0 ? <p style={{ color:C.text }}>暂无数据</p> : (
                    <table style={{ width:"100%", borderCollapse:"collapse", fontSize:"13px" }}>
                      <TableHead cols={["周期","订单数","收入"]} />
                      <tbody>
                        {revenueData.map((r) => (
                          <tr key={r._id} style={{ borderBottom:`1px solid ${C.border}` }}>
                            <td style={{ padding:"7px 8px" }}>{r._id}</td>
                            <td style={{ padding:"7px 8px", color:C.cyan }}>{r.orders}</td>
                            <td style={{ padding:"7px 8px", color:C.green, fontWeight:700 }}>¥{r.revenue}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
                <div style={cardSt}>
                  <h3 style={{ fontWeight:800, marginBottom:"14px", color:C.purple }}>📈 用户增长</h3>
                  {growthData.length === 0 ? <p style={{ color:C.text }}>暂无数据</p> : (
                    <table style={{ width:"100%", borderCollapse:"collapse", fontSize:"13px" }}>
                      <TableHead cols={["月份","新用户"]} />
                      <tbody>
                        {growthData.map((r) => (
                          <tr key={r._id} style={{ borderBottom:`1px solid ${C.border}` }}>
                            <td style={{ padding:"7px 8px" }}>{r._id}</td>
                            <td style={{ padding:"7px 8px", color:C.purple, fontWeight:700 }}>+{r.count}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
}
