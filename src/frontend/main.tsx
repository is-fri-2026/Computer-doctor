import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  Bell,
  ChevronDown,
  CircleHelp,
  Laptop,
  LayoutDashboard,
  LogOut,
  Menu,
  Monitor,
  Plus,
  Settings,
  Ticket,
  Wrench,
  X,
} from "lucide-react";
import AdminDashboard, { AdminPasswordChange } from "./AdminDashboard";
import { apiRequest, type ApiTicket, type ApiUser, type LoginResponse } from "./api";
import "./styles.css";

type Role = "customer" | "technician" | "admin";
type Status = "Pending" | "Assigned" | "In Progress" | "Waiting for Parts" | "Completed";

type RepairTicket = {
  id: string;
  device: string;
  problem: string;
  status: Status;
  date: string;
  customer: string;
  technician?: string;
};

type AuthSession = {
  user: ApiUser;
  token: string;
  role: Role;
  mustChangePassword: boolean;
};

function getDisplayName(email: string): string {
  const name = email.split("@")[0]?.replace(/[._-]+/g, " ").trim();
  return name ? name.replace(/\b\w/g, (letter) => letter.toUpperCase()) : "there";
}

function mapStatus(status: string): Status {
  const normalized = status.trim().toLowerCase().replace(/[_-]+/g, " ");
  const statuses: Record<string, Status> = {
    pending: "Pending",
    assigned: "Assigned",
    "in progress": "In Progress",
    "waiting for parts": "Waiting for Parts",
    completed: "Completed",
  };
  const mappedStatus = statuses[normalized];
  if (!mappedStatus) throw new Error(`The API returned an unsupported ticket status: ${status}`);
  return mappedStatus;
}

function mapTicket(ticket: ApiTicket | null | undefined, customer: string, fallbackStatus?: string): RepairTicket {
  const status = ticket?.status ?? fallbackStatus;
  if (
    !ticket ||
    !Number.isInteger(ticket.ticket_id) ||
    typeof ticket.description !== "string" ||
    typeof status !== "string"
  ) {
    throw new Error("The API returned a ticket in an unexpected format.");
  }

  const parsedDescription = /^Device: (.+)\r?\nProblem: ([\s\S]*)$/.exec(ticket.description);
  const date = ticket.date_created ? new Date(ticket.date_created) : null;

  return {
    id: `CD-${ticket.ticket_id}`,
    device: parsedDescription?.[1] ?? "Computer",
    problem: parsedDescription?.[2] ?? ticket.description,
    status: mapStatus(status),
    date: date && !Number.isNaN(date.getTime())
      ? date.toLocaleDateString(undefined, { day: "numeric", month: "short" })
      : "Date unavailable",
    customer,
  };
}

const statusClass: Record<Status, string> = {
  Pending: "status-blue",
  Assigned: "status-orange",
  "In Progress": "status-purple",
  "Waiting for Parts": "status-orange",
  Completed: "status-green",
};

function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark"><Wrench size={19} strokeWidth={2.4} /></span>
      <span>Computer Doctor</span>
    </div>
  );
}

function Login({
  onLogin,
  onRegister,
  adminPortal,
}: {
  onLogin: (email: string, password: string, expectedRole: Role) => Promise<void>;
  onRegister: (details: { email: string; password: string; first_name: string; last_name: string }) => Promise<void>;
  adminPortal: boolean;
}) {
  const [role, setRole] = useState<Role>(adminPortal ? "admin" : "customer");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsSubmitting(true);

    try {
      if (mode === "register") {
        await onRegister({
          email: email.trim(),
          password,
          first_name: firstName.trim(),
          last_name: lastName.trim(),
        });
        setMode("login");
        setPassword("");
        setNotice("Account created. Sign in with your new email and password.");
      } else {
        await onLogin(email.trim(), password, role);
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-brand-panel" aria-label="Computer Doctor introduction">
        <Brand />
        <div className="brand-copy">
          <p className="eyebrow">Repair desk</p>
          <h1>Keep every repair moving.</h1>
          <p>Book, track and manage computer repairs in one clear workspace.</p>
        </div>
        <div className="brand-visual" aria-hidden="true">
          <div className="visual-laptop"><Monitor size={52} strokeWidth={1.25} /></div>
          <div className="visual-card visual-card-one"><span /><span /><span /></div>
          <div className="visual-card visual-card-two"><Wrench size={24} /></div>
        </div>
        <p className="brand-footer">Service desk · Ljubljana</p>
      </section>

      <section className="login-form-panel">
        <form className="login-card" onSubmit={submit}>
          <div className="login-heading">
            <p className="eyebrow">{mode === "login" ? adminPortal ? "Administrator access" : "Welcome back" : "Join the repair desk"}</p>
            <h2>{mode === "login" ? "Sign in" : "Create account"}</h2>
          </div>

          {mode === "login" && adminPortal ? (
            <p className="register-note">This sign-in is for shop administrators.</p>
          ) : mode === "login" ? (
            <div className="role-switch" aria-label="Choose account type">
              <button type="button" className={role === "customer" ? "active" : ""} onClick={() => setRole("customer")}>Customer</button>
              <button type="button" className={role === "technician" ? "active" : ""} onClick={() => setRole("technician")}>Technician</button>
            </div>
          ) : (
            <p className="register-note">Customer accounts are created here. Technician accounts are set up by the shop.</p>
          )}

          {mode === "register" && (
            <div className="name-fields">
              <label>
                First name
                <input required autoComplete="given-name" value={firstName} onChange={(event) => setFirstName(event.target.value)} />
              </label>
              <label>
                Last name
                <input required autoComplete="family-name" value={lastName} onChange={(event) => setLastName(event.target.value)} />
              </label>
            </div>
          )}

          <label>
            Email address
            <input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" />
          </label>
          <label>
            Password
            <input type="password" required minLength={mode === "register" ? 8 : undefined} autoComplete={mode === "register" ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={mode === "register" ? "At least 8 characters" : "Enter your password"} />
          </label>
          {error && <p className="form-error">{error}</p>}
          {notice && <p className="reset-message" role="status">{notice}</p>}

          <button className="primary-button login-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
          </button>
          {mode === "login" && <button className="text-button" type="button" onClick={() => setNotice("Password reset is not available yet. Contact the shop if you need help signing in.")}>Forgot password?</button>}
          {!adminPortal && (role === "customer" || mode === "register") && (
            <p className="auth-switch">
              {mode === "login" ? "New here?" : "Already have an account?"}{" "}
              <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); setNotice(""); }}>
                {mode === "login" ? "Create an account" : "Sign in"}
              </button>
            </p>
          )}
          <p className="demo-hint">Sign-in details are checked by the repair shop API.</p>
        </form>
      </section>
    </main>
  );
}

function Sidebar({ role, name, active, onNavigate, onLogout }: {
  role: Role;
  name: string;
  active: string;
  onNavigate: (value: string) => void;
  onLogout: () => void;
}) {
  const items = role === "customer"
    ? [
        { label: "Overview", icon: LayoutDashboard },
        { label: "My tickets", icon: Ticket },
      ]
    : role === "technician"
      ? [
        { label: "Overview", icon: LayoutDashboard },
        { label: "Assigned tickets", icon: Ticket },
      ]
      : [
        { label: "Technicians", icon: Ticket },
      ];

  return (
    <aside className="sidebar">
      <Brand />
      <nav aria-label="Main navigation">
        {items.map(({ label, icon: Icon }) => (
          <button key={label} className={active === label ? "nav-item active" : "nav-item"} onClick={() => onNavigate(label)}>
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <button className="nav-item"><CircleHelp size={18} /><span>Help</span></button>
        <button className="nav-item"><Settings size={18} /><span>Settings</span></button>
        <button className="profile-button" onClick={onLogout}>
          <span className="avatar">{getInitials(name)}</span>
          <span className="profile-copy"><strong>{name}</strong><small>{role === "admin" ? "Admin" : role === "customer" ? "Customer" : "Technician"}</small></span>
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}

function getInitials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "?";
}

function Header({ title, onMenu, role }: { title: string; onMenu: () => void; role: Role }) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  return (
    <header className="topbar">
      <button className="icon-button menu-button" onClick={onMenu} aria-label="Open menu"><Menu size={21} /></button>
      <h2>{title}</h2>
      <div className="topbar-actions">
        <div className="notification-wrap">
          <button className="icon-button notification-button" aria-label="Notifications" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen((open) => !open)}>
            <Bell size={19} /><span />
          </button>
          {notificationsOpen && (
            <div className="notification-popover">
              <div className="notification-heading"><strong>Notifications</strong><button type="button" onClick={() => setNotificationsOpen(false)} aria-label="Close notifications"><X size={15} /></button></div>
              <p className="notification-empty">Ticket notifications are not connected yet.</p>
            </div>
          )}
        </div>
        <div className="topbar-role">{role === "admin" ? "Admin" : role === "customer" ? "Customer" : "Technician"}</div>
      </div>
    </header>
  );
}

function StatusPill({ status }: { status: Status }) {
  return <span className={`status-pill ${statusClass[status]}`}><span />{status}</span>;
}

function CustomerDashboard({ tickets, name, isLoading, error, onRetry, onCreate, onSelect }: {
  tickets: RepairTicket[];
  name: string;
  isLoading: boolean;
  error: string;
  onRetry: () => void;
  onCreate: () => void;
  onSelect: (ticket: RepairTicket) => void;
}) {
  const [filter, setFilter] = useState("All tickets");
  const visible = filter === "All tickets" ? tickets : tickets.filter((ticket) => ticket.status === filter);
  return (
    <div className="dashboard customer-dashboard">
      <section className="welcome-row">
        <div>
          <p className="eyebrow">Your repair desk</p>
          <h1>Welcome, {name}</h1>
        </div>
        <button className="primary-button" onClick={onCreate}><Plus size={18} />New ticket</button>
      </section>

      <section className="summary-grid">
        <article className="summary-card">
          <div className="summary-icon blue"><Ticket size={19} /></div>
          <div><span>Pending</span><strong>{tickets.filter((ticket) => ticket.status === "Pending").length}</strong></div>
        </article>
        <article className="summary-card">
          <div className="summary-icon orange"><Wrench size={19} /></div>
          <div><span>Active</span><strong>{tickets.filter((ticket) => ticket.status !== "Pending" && ticket.status !== "Completed").length}</strong></div>
        </article>
      </section>

      <section className="content-card">
        <div className="card-header">
          <div>
            <p className="eyebrow">Your repairs</p>
            <h3>Recent tickets</h3>
          </div>
          <label className="filter-select">
            <span className="sr-only">Filter tickets</span>
            <select value={filter} onChange={(event) => setFilter(event.target.value)}>
              <option>All tickets</option>
              {(["Pending", "Assigned", "In Progress", "Waiting for Parts", "Completed"] as Status[]).map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
            <ChevronDown size={15} />
          </label>
        </div>

        {error && <div className="api-error" role="alert"><span>{error}</span><button type="button" className="text-button" onClick={onRetry}>Try again</button></div>}
        {isLoading ? (
          <div className="ticket-empty">Loading your tickets…</div>
        ) : !error && visible.length === 0 ? (
          <div className="ticket-empty">No tickets yet. Use “New ticket” when you’re ready to book a repair.</div>
        ) : (
        <div className="ticket-list">
          {visible.map((ticket) => (
            <article className="ticket-row" key={ticket.id}>
              <div className="device-icon"><Laptop size={21} /></div>
              <div className="ticket-main">
                <div className="ticket-title"><strong>{ticket.device}</strong><span>{ticket.id}</span></div>
                <p>{ticket.problem}</p>
              </div>
              <StatusPill status={ticket.status} />
              <time>{ticket.date}</time>
              <button className="icon-button" aria-label={`Open ${ticket.id}`} onClick={() => onSelect(ticket)}><ArrowLeft className="arrow-forward" size={18} /></button>
            </article>
          ))}
        </div>
        )}
      </section>
    </div>
  );
}

const technicianStatusOptions: Partial<Record<Status, Status[]>> = {
  Assigned: ["In Progress", "Waiting for Parts"],
  "In Progress": ["Waiting for Parts", "Completed"],
  "Waiting for Parts": ["In Progress"],
};

function TechnicianDashboard({ email, token }: { email: string; token: string }) {
  const [availableTickets, setAvailableTickets] = useState<RepairTicket[]>([]);
  const [assignedTickets, setAssignedTickets] = useState<RepairTicket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyTicketId, setBusyTicketId] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError("");

    Promise.all([
      apiRequest<{ tickets: ApiTicket[] }>("/api/technician/available-tickets", {
        token,
        signal: controller.signal,
      }),
      apiRequest<{ tickets: ApiTicket[] }>("/api/technician/tickets", {
        token,
        signal: controller.signal,
      }),
    ])
      .then(([available, assigned]) => {
        if (!Array.isArray(available.tickets) || !Array.isArray(assigned.tickets)) {
          throw new Error("The API returned an unexpected technician ticket list.");
        }
        setAvailableTickets(available.tickets.map((ticket) => mapTicket(ticket, "Customer", "pending")));
        setAssignedTickets(assigned.tickets.map((ticket) => {
          const customerName = [ticket.customer_first_name, ticket.customer_last_name].filter(Boolean).join(" ");
          return mapTicket(ticket, customerName || "Customer");
        }));
      })
      .catch((loadError: unknown) => {
        if (loadError instanceof DOMException && loadError.name === "AbortError") return;
        setError(loadError instanceof Error ? loadError.message : "Could not load technician tickets.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [token, reload]);

  async function claimTicket(ticket: RepairTicket) {
    setBusyTicketId(ticket.id);
    setError("");
    setNotice("");
    try {
      await apiRequest(`/api/technician/tickets/${ticket.id.slice(3)}/claim`, {
        method: "PATCH",
        token,
      });
      setNotice(`${ticket.id} has been added to your assigned repairs.`);
      setReload((current) => current + 1);
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "The ticket could not be claimed.");
    } finally {
      setBusyTicketId(null);
    }
  }

  async function updateStatus(ticket: RepairTicket, nextStatus: Status) {
    setBusyTicketId(ticket.id);
    setError("");
    setNotice("");
    try {
      await apiRequest(`/api/technician/tickets/${ticket.id.slice(3)}/status`, {
        method: "PATCH",
        token,
        body: { status: nextStatus.toLowerCase().replace(/ /g, "_") },
      });
      setNotice(`${ticket.id} is now ${nextStatus.toLowerCase()}.`);
      setReload((current) => current + 1);
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "The ticket status could not be updated.");
    } finally {
      setBusyTicketId(null);
    }
  }

  return (
    <div className="dashboard technician-dashboard">
      <section className="welcome-row">
        <div>
          <p className="eyebrow">Technician account</p>
          <h1>Welcome, {getDisplayName(email)}</h1>
        </div>
      </section>
      <section className="tech-overview">
        <article className="metric-card"><span>Available tickets</span><strong>{availableTickets.length}</strong><small>Waiting to be claimed</small></article>
        <article className="metric-card"><span>Assigned to you</span><strong>{assignedTickets.length}</strong><small>Your current repair queue</small></article>
        <article className="metric-card"><span>Completed</span><strong>{assignedTickets.filter((ticket) => ticket.status === "Completed").length}</strong><small>Finished repairs</small></article>
      </section>

      {error && <div className="api-error" role="alert"><span>{error}</span><button type="button" className="text-button" onClick={() => setReload((current) => current + 1)}>Try again</button></div>}
      {notice && <p className="admin-success technician-notice" role="status">{notice}</p>}

      <section className="content-card technician-ticket-card">
        <div className="card-header">
          <div><p className="eyebrow">New work</p><h3>Available tickets</h3></div>
          <span className="worklist-count">{availableTickets.length}</span>
        </div>
        {isLoading ? <div className="ticket-empty">Loading available tickets…</div>
          : availableTickets.length === 0 ? <div className="ticket-empty">There are no unassigned tickets right now.</div>
            : <div className="ticket-list">
              {availableTickets.map((ticket) => (
                <article className="ticket-row technician-ticket-row" key={ticket.id}>
                  <div className="device-icon"><Laptop size={21} /></div>
                  <div className="ticket-main">
                    <div className="ticket-title"><strong>{ticket.device}</strong><span>{ticket.id}</span></div>
                    <p>{ticket.problem}</p>
                  </div>
                  <time>{ticket.date}</time>
                  <button className="primary-button" disabled={busyTicketId === ticket.id} onClick={() => void claimTicket(ticket)}>
                    {busyTicketId === ticket.id ? "Claiming…" : "Claim"}
                  </button>
                </article>
              ))}
            </div>}
      </section>

      <section className="content-card technician-ticket-card">
        <div className="card-header">
          <div><p className="eyebrow">Your repair desk</p><h3>Assigned tickets</h3></div>
          <span className="worklist-count">{assignedTickets.length}</span>
        </div>
        {isLoading ? <div className="ticket-empty">Loading your assigned tickets…</div>
          : assignedTickets.length === 0 ? <div className="ticket-empty">Claim an available ticket to start a repair.</div>
            : <div className="ticket-list">
              {assignedTickets.map((ticket) => {
                const nextStatuses = technicianStatusOptions[ticket.status] ?? [];
                return (
                  <article className="ticket-row technician-ticket-row" key={ticket.id}>
                    <div className="device-icon"><Laptop size={21} /></div>
                    <div className="ticket-main">
                      <div className="ticket-title"><strong>{ticket.device}</strong><span>{ticket.id}</span></div>
                      <p>{ticket.customer} · {ticket.problem}</p>
                    </div>
                    <StatusPill status={ticket.status} />
                    {nextStatuses.length > 0 ? (
                      <label className="technician-status-control">
                        <span className="sr-only">Update status for {ticket.id}</span>
                        <select
                          value=""
                          disabled={busyTicketId === ticket.id}
                          onChange={(event) => {
                            const nextStatus = nextStatuses.find((status) => status === event.target.value);
                            if (nextStatus) void updateStatus(ticket, nextStatus);
                          }}
                        >
                          <option value="" disabled>Update status</option>
                          {nextStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
                        </select>
                      </label>
                    ) : <span className="technician-complete-label">Complete</span>}
                  </article>
                );
              })}
            </div>}
      </section>
    </div>
  );
}

function NewTicketModal({ onClose, onCreate }: { onClose: () => void; onCreate: (device: string, problem: string) => Promise<void> }) {
  const [device, setDevice] = useState("");
  const [problem, setProblem] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      await onCreate(device.trim(), problem.trim());
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "The ticket could not be submitted.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="new-ticket-title" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <div><p className="eyebrow">Repair request</p><h3 id="new-ticket-title">New ticket</h3></div>
          <button className="icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button>
        </div>
        <form onSubmit={submit}>
          <label>Device
            <input value={device} onChange={(event) => setDevice(event.target.value)} placeholder="e.g. MacBook Pro 14 inch" />
          </label>
          <label>What seems to be wrong?
            <textarea value={problem} onChange={(event) => setProblem(event.target.value)} placeholder="Describe the issue as clearly as you can" rows={5} />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-button" disabled={isSubmitting || !device.trim() || !problem.trim()}>{isSubmitting ? "Submitting..." : "Submit ticket"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TicketDetailModal({ ticket, onClose }: { ticket: RepairTicket; onClose: () => void }) {
  const stages: Status[] = ["Pending", "Assigned", "In Progress", "Waiting for Parts", "Completed"];
  const currentIndex = stages.indexOf(ticket.status);

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div className="modal ticket-detail-modal" role="dialog" aria-modal="true" aria-labelledby="ticket-detail-title" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <div>
            <p className="eyebrow">Repair ticket</p>
            <h3 id="ticket-detail-title">{ticket.id}</h3>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button>
        </div>

        <div className="detail-summary">
          <div className="device-icon large"><Laptop size={25} /></div>
          <div><span>Device</span><strong>{ticket.device}</strong></div>
          <StatusPill status={ticket.status} />
        </div>

        <div className="detail-copy">
          <span>Reported problem</span>
          <p>{ticket.problem}</p>
        </div>

        <div className="progress-list" aria-label="Repair progress">
          {stages.map((stage, index) => (
            <div className={index <= currentIndex ? "progress-step done" : "progress-step"} key={stage}>
              <span>{index < currentIndex ? "✓" : index + 1}</span>
              <div><strong>{stage}</strong>{index === currentIndex && <small>Current status</small>}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function App() {
  const adminPortal = window.location.pathname.replace(/\/+$/, "").endsWith("/admin");
  const [session, setSession] = useState<AuthSession | null>(null);
  const [active, setActive] = useState("Overview");
  const [tickets, setTickets] = useState<RepairTicket[]>([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [ticketsError, setTicketsError] = useState("");
  const [ticketsReload, setTicketsReload] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCustomerTicket, setSelectedCustomerTicket] = useState<RepairTicket | null>(null);
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => {
    if (!session || session.role !== "customer") {
      setTickets([]);
      setTicketsLoading(false);
      setTicketsError("");
      return;
    }

    const controller = new AbortController();
    const customerName = getDisplayName(session.user.email);
    setTicketsLoading(true);
    setTicketsError("");

    apiRequest<{ tickets: ApiTicket[] }>("/api/tickets", {
      token: session.token,
      signal: controller.signal,
    })
      .then((response) => {
        if (!Array.isArray(response.tickets)) {
          throw new Error("The API returned an unexpected ticket list.");
        }
        setTickets(response.tickets.map((ticket) => mapTicket(ticket, customerName)));
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setTicketsError(error instanceof Error ? error.message : "Could not load your tickets.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setTicketsLoading(false);
      });

    return () => controller.abort();
  }, [session, ticketsReload]);

  async function handleLogin(email: string, password: string, expectedRole: Role) {
    const response = await apiRequest<LoginResponse>("/api/auth/login", {
      method: "POST",
      body: { email, password },
    });

    if (
      typeof response?.token !== "string" ||
      typeof response.user?.user_id !== "number" ||
      typeof response.user.email !== "string" ||
      typeof response.user.role !== "string"
    ) {
      throw new Error("The API returned an unexpected login response.");
    }

    const role = response.user.role.toLowerCase();
    if (role !== "customer" && role !== "technician" && role !== "admin") {
      throw new Error(`This account role (${response.user.role}) is not supported by the frontend.`);
    }
    if (role !== expectedRole) {
      throw new Error(`This account is registered as a ${role}. Choose ${role} above and try again.`);
    }
    if (role === "admin" && typeof response.user.has_to_change_pass !== "boolean") {
      throw new Error("The admin login response must include the has_to_change_pass flag.");
    }

    setTickets([]);
    setSession({
      user: response.user,
      token: response.token,
      role,
      mustChangePassword: role === "admin" && response.user.has_to_change_pass === true,
    });
    setActive(role === "admin" ? "Technicians" : "Overview");
  }

  async function handleRegister(details: { email: string; password: string; first_name: string; last_name: string }) {
    await apiRequest("/api/auth/register", {
      method: "POST",
      body: details,
    });
  }

  async function handleCreateTicket(device: string, problem: string) {
    if (!session || session.role !== "customer") {
      throw new Error("Sign in with a customer account before creating a ticket.");
    }

    const response = await apiRequest<{ ticket: ApiTicket }>("/api/tickets", {
      method: "POST",
      token: session.token,
      body: { description: `Device: ${device}\nProblem: ${problem}` },
    });

    const ticket = mapTicket(response.ticket, getDisplayName(session.user.email));
    setTickets((current) => [ticket, ...current]);
    setModalOpen(false);
  }

  async function handleChangeAdminPassword(newPassword: string) {
    if (!session || session.role !== "admin" || !session.mustChangePassword) {
      throw new Error("This admin session is not waiting for a password change.");
    }

    await apiRequest("/api/auth/change-password", {
      method: "POST",
      token: session.token,
      body: { new_password: newPassword },
    });

    setSession((current) => current
      ? { ...current, mustChangePassword: false }
      : current);
  }

  function logout() {
    setSession(null);
    setTickets([]);
    setSelectedCustomerTicket(null);
    setActive("Overview");
  }

  if (!session) return <Login onLogin={handleLogin} onRegister={handleRegister} adminPortal={adminPortal} />;
  if (session.role === "admin" && session.mustChangePassword) {
    return (
      <AdminPasswordChange
        onChangePassword={handleChangeAdminPassword}
        onLogout={logout}
      />
    );
  }

  return (
    <div className="app-shell">
      <div className={mobileNav ? "sidebar-wrap open" : "sidebar-wrap"} onClick={() => setMobileNav(false)}>
        <div onClick={(event) => event.stopPropagation()}>
          <Sidebar role={session.role} name={getDisplayName(session.user.email)} active={active} onNavigate={(value) => { setActive(value); setMobileNav(false); }} onLogout={logout} />
        </div>
      </div>
      <main className="main-area">
        <Header title={active} role={session.role} onMenu={() => setMobileNav(true)} />
        {session.role === "customer"
          ? <CustomerDashboard tickets={tickets} name={getDisplayName(session.user.email)} isLoading={ticketsLoading} error={ticketsError} onRetry={() => setTicketsReload((reload) => reload + 1)} onCreate={() => setModalOpen(true)} onSelect={setSelectedCustomerTicket} />
          : session.role === "technician"
            ? <TechnicianDashboard email={session.user.email} token={session.token} />
            : <AdminDashboard token={session.token} email={session.user.email} />}
      </main>
      {modalOpen && <NewTicketModal onClose={() => setModalOpen(false)} onCreate={handleCreateTicket} />}
      {selectedCustomerTicket && <TicketDetailModal ticket={selectedCustomerTicket} onClose={() => setSelectedCustomerTicket(null)} />}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
