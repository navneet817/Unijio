import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  Building2,
  Check,
  Copy,
  Eye,
  EyeOff,
  Inbox,
  LayoutDashboard,
  Menu,
  Search,
  Settings2,
  ShieldCheck,
  UsersRound,
  X,
} from "lucide-react";
import { api, errorMessage } from "../../lib/api.js";
import { getWhatsAppUrl } from "@unijio/contracts";
import {
  formatIndiaDate,
  formatIndiaDateTime,
  indiaDateEndToIso,
  indiaDateStartToIso,
  indiaDateTimeInputToIso,
  toIndiaDateTimeInput,
} from "../../utils/dateTime.js";
import AdminCollegeManager from "./AdminCollegeManager.jsx";

const adminNavItems = [
  { key: "overview", label: "Overview", to: "/admin", icon: LayoutDashboard },
  { key: "enquiries", label: "Enquiries", to: "/admin/enquiries", icon: Inbox },
  { key: "team", label: "Counsellors", to: "/admin/counsellors", icon: UsersRound },
  { key: "colleges", label: "College listings", to: "/admin/colleges", icon: Building2, adminOnly: true },
];

const adminPageCopy = {
  overview: {
    eyebrow: "Workspace",
    title: "Enquiry dashboard",
    description: "Monitor student requests and see what needs attention.",
  },
  enquiries: {
    title: "Enquiries",
    description: "Search, review and follow up on student requests.",
  },
  team: {
    title: "Counsellor team",
    description: "Manage staff access and keep track of assigned enquiries.",
  },
  colleges: {
    title: "College listings",
    description: "Maintain the institution profiles shown on the public website.",
  },
  settings: {
    title: "Profile",
    description: "Manage the public contact details and notification delivery.",
  },
};
function AdminPage() {
  const { pathname } = useLocation();
  const [user, setUser] = useState(null),
    [login, setLogin] = useState(true),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [showPassword, setShowPassword] = useState(false),
    [mobileNavOpen, setMobileNavOpen] = useState(false),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [items, setItems] = useState([]),
    [stats, setStats] = useState({}),
    [staff, setStaff] = useState([]),
    [selected, setSelected] = useState(null),
    [query, setQuery] = useState(""),
    [status, setStatus] = useState(""),
    [serviceType, setServiceType] = useState(""),
    [assignedTo, setAssignedTo] = useState(""),
    [fromDate, setFromDate] = useState(""),
    [toDate, setToDate] = useState(""),
    [page, setPage] = useState(1),
    [pageCount, setPageCount] = useState(1),
    [totalFiltered, setTotalFiltered] = useState(0),
    [settings, setSettings] = useState({
      businessName: "Unijio",
      socialLinks: {},
    }),
    [savingSettings, setSavingSettings] = useState(false),
    [settingsSaved, setSettingsSaved] = useState(false),
    [followUpAt, setFollowUpAt] = useState(""),
    [savingFollowUp, setSavingFollowUp] = useState(false),
    [retryingEmails, setRetryingEmails] = useState(false),
    [retryStatus, setRetryStatus] = useState(""),
    [note, setNote] = useState(""),
    [staffName, setStaffName] = useState(""),
    [staffEmail, setStaffEmail] = useState(""),
    [addingStaff, setAddingStaff] = useState(false),
    [creatingStaff, setCreatingStaff] = useState(false),
    [createdTemporaryPassword, setCreatedTemporaryPassword] = useState(""),
    [temporaryPasswordCopied, setTemporaryPasswordCopied] = useState(false);
  const activeSection =
    pathname.endsWith("/enquiries")
      ? "enquiries"
      : pathname.endsWith("/counsellors")
        ? "team"
        : pathname.endsWith("/colleges")
          ? "colleges"
          : pathname.endsWith("/settings")
            ? "settings"
            : "overview";
  const currentPage = adminPageCopy[activeSection];
  const visibleNavItems = adminNavItems.filter(
    (item) => !item.adminOnly || user?.role === "admin",
  );
  const labels = {
    new: "New",
    pending: "Pending",
    contacted: "Contacted",
    resolved: "Resolved",
  };
  const refresh = async (currentUser = user, pageNumber = page) => {
    const params = {
      q: query || undefined,
      status: status || undefined,
      serviceType: serviceType || undefined,
      assignedTo: assignedTo || undefined,
      from: indiaDateStartToIso(fromDate),
      to: indiaDateEndToIso(toDate),
      page: pageNumber,
      limit: 25,
    };
    const [summary, list, team, site] = await Promise.all([
      api.get("/dashboard/summary"),
      api.get("/enquiries", { params }),
      api.get("/staff", {
        params: {
          includeInactive: currentUser?.role === "admin" ? "true" : undefined,
        },
      }),
      api.get("/settings"),
    ]);
    setStats(summary.data);
    setItems(list.data.items);
    setPage(list.data.page || pageNumber);
    setPageCount(list.data.pages || 1);
    setTotalFiltered(list.data.total || 0);
    setStaff(team.data.items);
    setSettings(site.data || { businessName: "Unijio", socialLinks: {} });
  };
  const saveSettings = async (event) => {
    event.preventDefault();
    if (
      settings.whatsappNumber?.trim() &&
      !getWhatsAppUrl(settings.whatsappNumber)
    ) {
      setError("Enter a valid 10-digit Indian mobile number, optionally with +91.");
      return;
    }
    setSavingSettings(true);
    setSettingsSaved(false);
    setError("");
    try {
      const socialLinks = Object.fromEntries(
        Object.entries({
          ...settings.socialLinks,
          x: settings.socialLinks?.x || settings.socialLinks?.twitter || "",
        })
          .filter(([key]) => key !== "twitter")
          .filter(([, value]) => String(value || "").trim()),
      );
      const response = await api.patch("/settings", {
        ...settings,
        socialLinks,
      });
      setSettings(response.data);
      setSettingsSaved(true);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSavingSettings(false);
    }
  };
  useEffect(() => {
    api
      .get("/auth/csrf")
      .then(() => api.get("/auth/me"))
      .then(async (response) => {
        setUser(response.data.user);
        setLogin(false);
        await refresh(response.data.user);
      })
      .catch(() => setLogin(true));
  }, []);
  const signIn = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.get("/auth/csrf");
      const response = await api.post("/auth/login", { email, password });
      setUser(response.data.user);
      setLogin(false);
      await refresh(response.data.user);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const open = async (item) => {
    try {
      const response = await api.get("/enquiries/" + item._id);
      setSelected(response.data);
      setFollowUpAt(toIndiaDateTimeInput(response.data.followUpAt));
    } catch (e) {
      setError(errorMessage(e));
    }
  };
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setLogin(true);
      setUser(null);
      setCreatedTemporaryPassword("");
      setTemporaryPasswordCopied(false);
    }
  };
  const saveFollowUp = async () => {
    if (!selected) return;
    setSavingFollowUp(true);
    setError("");
    try {
      await api.patch("/enquiries/" + selected._id + "/follow-up", {
        followUpAt: followUpAt ? indiaDateTimeInputToIso(followUpAt) : null,
      });
      await open(selected);
      await refresh();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSavingFollowUp(false);
    }
  };
  const retryEmailNotifications = async () => {
    setRetryingEmails(true);
    setRetryStatus("");
    setError("");
    try {
      await api.post("/admin/notifications/retry");
      setRetryStatus("Failed notifications were queued for another attempt.");
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setRetryingEmails(false);
    }
  };
  if (login || !user)
    return (
      <div className="hero-bg grid min-h-screen place-items-center p-5">
        <form onSubmit={signIn} className="card w-full max-w-md p-8">
          <Link to="/" className="text-sm font-bold text-blue-700">
            ← Back to Unijio
          </Link>
          <span className="mt-6 grid size-12 place-items-center rounded-2xl bg-blue-50 text-blue-700">
            <ShieldCheck />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold text-[#082b70]">
            Staff sign in
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Authorized Unijio administrators and counsellors only.
          </p>
          <label className="field mt-5 block">
            <span>Email address</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className="field mt-4 block">
            <span>Password</span>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>
          {error && (
            <p
              role="alert"
              className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
            >
              {error}
            </p>
          )}
          <button disabled={busy} className="btn btn-primary mt-5 w-full">
            {busy ? "Signing in..." : "Sign in"}
          </button>

        </form>
      </div>
    );
  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="admin-sidebar">
        <Link to="/" className="admin-sidebar__brand">
          <span className="admin-sidebar__brand-mark">u</span>
          <span>unijio<small>STAFF WORKSPACE</small></span>
        </Link>
        <div className="admin-sidebar__section-label">WORKSPACE</div>
        <nav className="admin-sidebar__nav" aria-label="Staff workspace">
          {visibleNavItems.map(({ key, label, to, icon: Icon }) => (
            <NavLink
              key={key}
              to={to}
              end={key === "overview"}
              className={({ isActive }) =>
                "admin-nav-link" + (isActive ? " is-active" : "")
              }
            >
              <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar__profile">
          <span className="admin-sidebar__avatar">
            {(user.name || "U").slice(0, 1).toUpperCase()}
          </span>
          <span className="admin-sidebar__profile-copy">
            <b>{user.name}</b>
            <small>{user.role === "admin" ? "Administrator" : "Counsellor"}</small>
          </span>
          {user.role === "admin" && (
            <NavLink
              to="/admin/settings"
              title="Profile"
              aria-label="Profile"
              className={({ isActive }) =>
                "admin-sidebar__profile-settings" +
                (isActive ? " is-active" : "")
              }
            >
              <Settings2 size={17} aria-hidden="true" />
              <span>Settings</span>
            </NavLink>
          )}
        </div>
      </aside>
      <main className="admin-main">
        <header className="admin-topbar">
          <button
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            className="admin-menu-toggle"
            aria-label="Toggle dashboard navigation"
            aria-expanded={mobileNavOpen}
          >
            {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="admin-topbar__identity">
            <span className="admin-topbar__overline">{currentPage.eyebrow}</span>
            <b>{user.name}</b>
          </div>
          {user.role === "admin" && (
            <NavLink
              to="/admin/settings"
              title="Profile"
              aria-label="Profile"
              className="admin-topbar__settings"
            >
              <Settings2 size={17} aria-hidden="true" />
            </NavLink>
          )}
          <nav className="admin-compact-nav" aria-label="Staff workspace">
            {visibleNavItems.map(({ key, label, to }) => (
              <NavLink
                key={key}
                to={to}
                end={key === "overview"}
                className={({ isActive }) => (isActive ? "is-active" : "")}
              >
                {key === "team"
                  ? "Team"
                  : key === "colleges"
                    ? "Colleges"
                    : label}
              </NavLink>
            ))}
          </nav>
          <div className="admin-topbar__actions">
            <button
              onClick={() => refresh().catch((e) => setError(errorMessage(e)))}
              className="btn btn-light !px-3 !py-2 text-xs"
            >
              Refresh
            </button>
            <button
              onClick={logout}
              className="btn btn-light !px-3 !py-2 text-xs"
            >
              Sign out
            </button>
          </div>
        </header>
        {mobileNavOpen && (
          <nav className="admin-mobile-nav" aria-label="Staff workspace">
            {visibleNavItems.map(({ key, label, to, icon: Icon }) => (
              <NavLink
                key={key}
                to={to}
                end={key === "overview"}
                onClick={() => setMobileNavOpen(false)}
                className={({ isActive }) =>
                  "admin-mobile-nav__link" + (isActive ? " is-active" : "")
                }
              >
                <Icon size={18} aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>
        )}
        <div className="admin-content">
          <div className="admin-page-heading">
            <div>
              <span className="eyebrow">{currentPage.eyebrow}</span>
              <h1>{currentPage.title}</h1>
              <p>{currentPage.description}</p>
            </div>
            <span className="admin-page-heading__role">
              {user.role === "admin" ? "Admin workspace" : "Counsellor workspace"}
            </span>
          </div>
          {activeSection === "overview" && (
            <>
          <div className="admin-overview-metrics mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {[
              ["Total enquiries", stats.total || 0],
              ["New", stats.counts?.new || 0],
              ["Pending", stats.counts?.pending || 0],
              ["Contacted", stats.counts?.contacted || 0],
              ["Resolved", stats.counts?.resolved || 0],
            ].map(([label, value]) => (
              <div key={label} className="card p-5">
                <span className="text-sm text-slate-500">{label}</span>
                <b className="mt-3 block text-3xl text-[#082b70]">{value}</b>
              </div>
            ))}
          </div>
          {stats.byService?.length > 0 && (
            <section className="card mt-5 p-5">
              <h2 className="font-bold text-[#082b70]">Enquiries by service</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {stats.byService.map((item) => (
                  <div key={item._id}>
                    <div className="flex justify-between text-xs">
                      <span>{item._id.replaceAll("_", " ")}</span>
                      <b>{item.count}</b>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-blue-50">
                      <div
                        className="h-2 rounded-full bg-blue-600"
                        style={{
                          width:
                            Math.max(
                              5,
                              (item.count / Math.max(1, stats.total)) * 100,
                            ) + "%",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
            </>
          )}
          {activeSection === "enquiries" && (
            <section id="enquiries" className="admin-panel mt-6 overflow-hidden">
              <div className="border-b p-5">
                <div>
                  <h2 className="font-bold text-[#082b70]">Enquiry register</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Review requests, assign owners and open a record to manage follow-up.
                  </p>
                </div>
                <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  <div className="relative">
                    <Search
                      className="absolute left-2.5 top-2.5 text-slate-400"
                      size={15}
                    />
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && refresh(user, 1)}
                      placeholder="Search"
                      className="w-full rounded-lg border py-2 pl-8 pr-2 text-xs"
                    />
                  </div>
                  <select
                    value={status}
                    onChange={(e) => {
                      setStatus(e.target.value);
                      setPage(1);
                    }}
                    className="rounded-lg border px-2 text-xs"
                  >
                    <option value="">All statuses</option>
                    {Object.keys(labels).map((key) => (
                      <option value={key} key={key}>
                        {labels[key]}
                      </option>
                    ))}
                  </select>
                  <select
                    value={serviceType}
                    onChange={(e) => {
                      setServiceType(e.target.value);
                      setPage(1);
                    }}
                    className="rounded-lg border px-2 text-xs"
                  >
                    <option value="">All services</option>
                    {[
                      ["college", "College counselling"],
                      ["education_loan", "Education loan"],
                      ["hostel_pg", "Hostel & PG"],
                      ["room_rental", "Room rental"],
                      ["general", "General"],
                    ].map(([value, label]) => (
                      <option value={value} key={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={assignedTo}
                    onChange={(e) => {
                      setAssignedTo(e.target.value);
                      setPage(1);
                    }}
                    disabled={user.role !== "admin"}
                    className="rounded-lg border px-2 text-xs"
                  >
                    <option value="">All counsellors</option>
                    {staff
                      .filter(
                        (person) =>
                          person.role === "counsellor" && person.isActive,
                      )
                      .map((person) => (
                        <option key={person._id} value={person._id}>
                          {person.name}
                        </option>
                      ))}
                  </select>
                  <input
                    type="date"
                    aria-label="From date"
                    value={fromDate}
                    onChange={(e) => {
                      setFromDate(e.target.value);
                      setPage(1);
                    }}
                    className="rounded-lg border px-2 text-xs"
                  />
                  <input
                    type="date"
                    aria-label="To date"
                    value={toDate}
                    onChange={(e) => {
                      setToDate(e.target.value);
                      setPage(1);
                    }}
                    className="rounded-lg border px-2 text-xs"
                  />
                  <button
                    onClick={() =>
                      refresh(user, 1).catch((e) => setError(errorMessage(e)))
                    }
                    className="btn btn-light !py-2 text-xs"
                  >
                    Apply filters
                  </button>
                </div>
              </div>
              {items.length === 0 ? (
                <p className="p-8 text-center text-sm text-slate-400">
                  No enquiries match these filters.
                </p>
              ) : (
                <>
                  <div className="grid gap-3 p-3 xl:hidden">
                    {items.map((item) => (
                      <button
                        key={item._id}
                        type="button"
                        onClick={() => open(item)}
                        className="w-full min-w-0 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-colors hover:border-blue-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                      >
                        <span className="flex items-center justify-between gap-3">
                          <span className="min-w-0 break-all font-mono text-xs font-semibold text-blue-700">
                            {item.enquiryId}
                          </span>
                          <span className="pill shrink-0">
                            {labels[item.status]}
                          </span>
                        </span>
                        <span className="mt-3 block truncate text-base font-bold text-slate-900">
                          {item.studentName}
                        </span>
                        <span className="mt-1 block text-sm capitalize text-slate-500">
                          {item.serviceType.replaceAll("_", " ")}
                        </span>
                        <span className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-xs">
                          <span className="min-w-0">
                            <span className="block text-slate-400">Date</span>
                            <span className="mt-1 block font-medium text-slate-700">
                              {formatIndiaDate(item.createdAt)}
                            </span>
                          </span>
                          <span className="min-w-0">
                            <span className="block text-slate-400">Counsellor</span>
                            <span className="mt-1 block truncate font-medium text-slate-700">
                              {item.assignedTo?.name || "Unassigned"}
                            </span>
                          </span>
                        </span>
                        <span className="mt-3 block text-sm font-semibold text-blue-700">
                          Open enquiry <span aria-hidden="true">→</span>
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="hidden overflow-x-auto xl:block">
                    <table className="w-full min-w-[820px] text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500">
                        <tr>
                          {[
                            "Enquiry ID",
                            "Student",
                            "Service",
                            "Date",
                            "Status",
                            "Assigned counsellor",
                            "Actions",
                          ].map((label) => (
                            <th className="px-3 py-3 font-semibold" key={label}>
                              {label}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((item) => (
                          <tr
                            onClick={() => open(item)}
                            className="cursor-pointer border-t border-slate-50 hover:bg-blue-50/60"
                            key={item._id}
                          >
                            <td className="px-3 py-3 font-mono font-semibold text-blue-700">
                              {item.enquiryId}
                            </td>
                            <td className="px-3 py-3 font-semibold">
                              {item.studentName}
                            </td>
                            <td className="px-3 py-3">
                              {item.serviceType.replaceAll("_", " ")}
                            </td>
                            <td className="px-3 py-3">
                              {formatIndiaDate(item.createdAt)}
                            </td>
                            <td className="px-3 py-3">
                              <span className="pill">{labels[item.status]}</span>
                            </td>
                            <td className="px-3 py-3">
                              {item.assignedTo?.name || "Unassigned"}
                            </td>
                            <td className="px-3 py-3">
                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  open(item);
                                }}
                                className="font-bold text-blue-700"
                              >
                                Open
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
              {totalFiltered > 0 && (
                <div className="flex items-center justify-between border-t border-slate-100 p-3 text-xs">
                  <span>
                    {totalFiltered} enquiries · Page {page} of {pageCount}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() =>
                        refresh(user, page - 1).catch((e) =>
                          setError(errorMessage(e)),
                        )
                      }
                      className="btn btn-light !px-3 !py-2 disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={page >= pageCount}
                      onClick={() =>
                        refresh(user, page + 1).catch((e) =>
                          setError(errorMessage(e)),
                        )
                      }
                      className="btn btn-light !px-3 !py-2 disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}
          {activeSection === "team" && (
            <section id="team" className="admin-panel mt-6 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-[#082b70]">Counsellor team</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Authorized staff accounts
                  </p>
                </div>
                {user.role === "admin" && (
                  <button
                    onClick={() => setAddingStaff(!addingStaff)}
                    className="grid size-11 place-items-center rounded-lg bg-blue-50 text-lg text-blue-700 sm:size-9"
                    aria-label="Add counsellor"
                  >
                    +
                  </button>
                )}
              </div>
              {addingStaff && user.role === "admin" && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setCreatingStaff(true);
                    setError("");
                    try {
                      const response = await api.post("/staff", {
                        name: staffName,
                        email: staffEmail,
                        role: "counsellor",
                      });
                      setCreatedTemporaryPassword(
                        response.data.temporaryPassword,
                      );
                      setTemporaryPasswordCopied(false);
                      setAddingStaff(false);
                      setStaffName("");
                      setStaffEmail("");
                      await refresh();
                    } catch (error) {
                      setError(errorMessage(error));
                    } finally {
                      setCreatingStaff(false);
                    }
                  }}
                  className="mt-4 grid gap-2 rounded-xl bg-slate-50 p-3"
                >
                  <label className="grid gap-1 text-sm font-medium text-slate-700">
                    Counsellor name
                    <input
                      required
                      autoComplete="name"
                      value={staffName}
                      onChange={(e) => setStaffName(e.target.value)}
                      className="min-h-11 rounded-lg border border-slate-200 bg-white px-3 text-base font-normal sm:text-sm"
                    />
                  </label>
                  <label className="grid gap-1 text-sm font-medium text-slate-700">
                    Email
                    <input
                      required
                      type="email"
                      autoComplete="email"
                      value={staffEmail}
                      onChange={(e) => setStaffEmail(e.target.value)}
                      className="min-h-11 rounded-lg border border-slate-200 bg-white px-3 text-base font-normal sm:text-sm"
                    />
                  </label>
                  <button
                    disabled={creatingStaff}
                    className="btn btn-primary min-h-11 !py-2 text-sm disabled:opacity-60"
                  >
                    {creatingStaff ? "Creating…" : "Create counsellor"}
                  </button>
                </form>
              )}
              {createdTemporaryPassword && (
                <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-blue-950">
                      Counsellor created
                    </p>
                    <button
                      type="button"
                      className="-mr-2 -mt-2 grid size-11 shrink-0 place-items-center rounded-lg text-blue-800 hover:bg-blue-100"
                      aria-label="Hide temporary password"
                      onClick={() => {
                        setCreatedTemporaryPassword("");
                        setTemporaryPasswordCopied(false);
                      }}
                    >
                      <X size={17} aria-hidden="true" />
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-blue-800">
                    Share this temporary password privately. It will only be
                    shown here once.
                  </p>
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <code className="flex min-h-11 min-w-0 flex-1 select-all items-center break-all rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm text-slate-900">
                      {createdTemporaryPassword}
                    </code>
                    <button
                      type="button"
                      className="btn btn-light min-h-11 gap-2 text-sm"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(
                            createdTemporaryPassword,
                          );
                          setTemporaryPasswordCopied(true);
                        } catch {
                          setError("Select and copy the temporary password manually.");
                        }
                      }}
                    >
                      {temporaryPasswordCopied ? (
                        <Check size={16} aria-hidden="true" />
                      ) : (
                        <Copy size={16} aria-hidden="true" />
                      )}
                      {temporaryPasswordCopied ? "Copied" : "Copy password"}
                    </button>
                  </div>
                  {temporaryPasswordCopied && (
                    <p className="mt-2 text-xs font-medium text-blue-800" role="status">
                      Password copied to clipboard.
                    </p>
                  )}
                </div>
              )}
              <div className="mt-4 grid gap-2">
                {staff.map((person) => (
                  <div
                    key={person._id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-3"
                  >
                    <span className="text-sm font-semibold">
                      {person.name}
                      <small className="block text-xs font-normal text-slate-400">
                        {person.role} · {person.assignedCount || 0} assigned
                      </small>
                    </span>
                    {user.role === "admin" && person.role === "counsellor" ? (
                      <button
                        onClick={async () => {
                          await api.patch("/staff/" + person._id + "/active", {
                            isActive: !person.isActive,
                          });
                          await refresh();
                        }}
                        className="text-xs font-semibold text-blue-700"
                      >
                        {person.isActive ? "Deactivate" : "Reactivate"}
                      </button>
                    ) : (
                      <span
                        className={
                          "size-2 rounded-full " +
                          (person.isActive ? "bg-emerald-500" : "bg-slate-300")
                        }
                      />
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
          {user.role === "admin" && activeSection === "colleges" && (
            <div className="mt-6">
              <AdminCollegeManager />
            </div>
          )}
          {user.role === "admin" && activeSection === "settings" && (
            <section id="settings" className="admin-panel mt-6 p-5">
                <div>
                  <h2 className="font-bold text-[#082b70]">Profile</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Manage the business details shown on public pages.
                  </p>
                </div>
                <form
                  onSubmit={saveSettings}
                  className="mt-4 grid gap-3 sm:grid-cols-2"
                >
                  <label className="field">
                    <span>Business name</span>
                    <input
                      value={settings.businessName || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          businessName: e.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>Business email</span>
                    <input
                      type="email"
                      value={settings.businessEmail || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          businessEmail: e.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>Business phone</span>
                    <input
                      value={settings.businessPhone || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          businessPhone: e.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>WhatsApp number</span>
                    <input
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel-national"
                      placeholder="+91 9876543210"
                      value={settings.whatsappNumber || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          whatsappNumber: e.target.value,
                        })
                      }
                    />
                    <small>Enter 10 digits; the +91 country prefix is optional.</small>
                  </label>
                  <label className="field sm:col-span-2">
                    <span>Business address</span>
                    <textarea
                      value={settings.address || ""}
                      onChange={(e) =>
                        setSettings({ ...settings, address: e.target.value })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>Instagram URL</span>
                    <input
                      type="url"
                      value={settings.socialLinks?.instagram || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          socialLinks: {
                            ...settings.socialLinks,
                            instagram: e.target.value,
                          },
                        })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>Facebook URL</span>
                    <input
                      type="url"
                      value={settings.socialLinks?.facebook || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          socialLinks: {
                            ...settings.socialLinks,
                            facebook: e.target.value,
                          },
                        })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>LinkedIn URL</span>
                    <input
                      type="url"
                      value={settings.socialLinks?.linkedin || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          socialLinks: {
                            ...settings.socialLinks,
                            linkedin: e.target.value,
                          },
                        })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>YouTube URL</span>
                    <input
                      type="url"
                      value={settings.socialLinks?.youtube || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          socialLinks: {
                            ...settings.socialLinks,
                            youtube: e.target.value,
                          },
                        })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>X (Twitter) URL</span>
                    <input
                      type="url"
                      value={
                        settings.socialLinks?.x ||
                        settings.socialLinks?.twitter ||
                        ""
                      }
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          socialLinks: {
                            ...settings.socialLinks,
                            x: e.target.value,
                          },
                        })
                      }
                    />
                  </label>
                  <div className="flex items-end justify-between gap-3">
                    <span>
                      {settingsSaved && (
                        <small className="text-emerald-700">
                          Settings saved.
                        </small>
                      )}
                    </span>
                    <button
                      disabled={savingSettings}
                      className="btn btn-primary disabled:opacity-60"
                    >
                      {savingSettings ? "Saving..." : "Save settings"}
                    </button>
                  </div>
                </form>

            </section>
          )}
          {user.role !== "admin" &&
            (activeSection === "colleges" || activeSection === "settings") && (
              <section className="admin-panel mt-6 p-6">
                <h2 className="text-lg font-bold text-slate-900">
                  Administrator access required
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  This workspace section is available to administrators only.
                </p>
              </section>
          )}
          {error && (
            <p
              role="alert"
              className="mt-5 rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
            >
              {error}
            </p>
          )}
        </div>
      </main>
      {selected && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/40"
          onClick={() => setSelected(null)}
        >
          <section
            onClick={(event) => event.stopPropagation()}
            className="h-full w-full max-w-xl overflow-y-auto bg-white p-5 shadow-2xl sm:p-7"
          >
            <button
              onClick={() => setSelected(null)}
              className="min-h-11 text-sm font-semibold text-blue-700"
            >
              Close details
            </button>
            <p className="mt-6 font-mono text-xs text-blue-700">
              {selected.enquiryId}
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#082b70]">
              {selected.studentName}
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              {selected.email} · {selected.contactNumber}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              WhatsApp: {selected.whatsappNumber}
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <label className="field">
                <span>Status</span>
                <select
                  value={selected.status}
                  onChange={async (e) => {
                    await api.patch("/enquiries/" + selected._id + "/status", {
                      status: e.target.value,
                    });
                    await open(selected);
                    await refresh();
                  }}
                >
                  {Object.keys(labels).map((key) => (
                    <option value={key} key={key}>
                      {labels[key]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Assigned counsellor</span>
                <select
                  disabled={user.role !== "admin"}
                  value={selected.assignedTo?._id || ""}
                  onChange={async (e) => {
                    await api.patch("/enquiries/" + selected._id + "/assign", {
                      counsellorId: e.target.value,
                    });
                    await open(selected);
                    await refresh();
                  }}
                >
                  <option value="">Unassigned</option>
                  {staff
                    .filter((person) => person.role === "counsellor")
                    .map((person) => (
                      <option key={person._id} value={person._id}>
                        {person.name}
                      </option>
                    ))}
                </select>
              </label>
            </div>
            <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
              <h3 className="font-bold">Follow-up reminder</h3>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                The assigned counsellor will receive an email when this reminder
                is due.
              </p>
              {selected.followUpReminderSentAt && (
                <p className="mt-2 text-xs text-emerald-700">
                  Last reminder sent{" "}
                  {formatIndiaDateTime(selected.followUpReminderSentAt)}.
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <input
                  type="datetime-local"
                  aria-label="Follow-up date and time"
                  value={followUpAt}
                  onChange={(e) => setFollowUpAt(e.target.value)}
                  className="min-w-0 flex-1 rounded-lg border bg-white px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  disabled={savingFollowUp}
                  onClick={saveFollowUp}
                  className="btn btn-primary !px-3 !py-2 text-xs disabled:opacity-60"
                >
                  {savingFollowUp ? "Saving..." : "Save reminder"}
                </button>
                <button
                  type="button"
                  onClick={() => setFollowUpAt("")}
                  className="btn btn-light !px-3 !py-2 text-xs"
                >
                  Clear date
                </button>
              </div>
            </div>
            <h3 className="mt-6 font-bold">Requirements</h3>
            <div className="mt-2 rounded-xl bg-slate-50 p-4 text-sm">
              {Object.entries(selected.details || {}).map(([key, value]) => (
                <p className="mb-2" key={key}>
                  <span className="capitalize text-slate-500">
                    {key.replace(/([A-Z])/g, " $1")}:{" "}
                  </span>
                  <b>{String(value)}</b>
                </p>
              ))}
            </div>
            <h3 className="mt-6 font-bold">Internal notes</h3>
            {(selected.notes || []).map((item, index) => (
              <div
                key={index}
                className="mt-2 rounded-xl bg-amber-50 p-3 text-sm"
              >
                {item.text}
                <small className="mt-1 block text-slate-400">
                  {formatIndiaDateTime(item.createdAt)}
                </small>
              </div>
            ))}
            <div className="mt-3 flex gap-2">
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add a staff-only note"
                className="min-w-0 flex-1 rounded-xl border px-3 py-2 text-sm"
              />
              <button
                onClick={async () => {
                  if (!note.trim()) return;
                  await api.post("/enquiries/" + selected._id + "/notes", {
                    text: note,
                  });
                  setNote("");
                  await open(selected);
                }}
                className="btn btn-primary !px-3 !py-2 text-xs"
              >
                Add note
              </button>
            </div>
            <h3 className="mt-6 font-bold">Activity history</h3>
            {(selected.activityHistory || [])
              .slice()
              .reverse()
              .map((item, index) => (
                <p
                  className="mt-2 border-l-2 border-blue-200 pl-3 text-xs text-slate-500"
                  key={index}
                >
                  {item.action} · {formatIndiaDateTime(item.createdAt)}
                </p>
              ))}
          </section>
        </div>
      )}
    </div>
  );
}
export default AdminPage;
