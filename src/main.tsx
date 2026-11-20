import React, { useEffect, useMemo, useState } from "react";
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
  Search,
  Settings,
  Ticket,
  Wrench,
  X,
} from "lucide-react";
import "./styles.css";

type Role = "customer" | "technician";
type Status = "Submitted" | "In progress" | "Waiting for parts" | "Completed";

type RepairTicket = {
  id: string;
  device: string;
  problem: string;
  status: Status;
  date: string;
  customer: string;
  technician?: string;
};

type ToastMessage = {
  id: number;
  text: string;
};

const initialTickets: RepairTicket[] = [
  { id: "CD-1048", device: "MacBook Pro 14\"", problem: "Battery drains quickly and the fan runs constantly.", status: "In progress", date: "18 Nov", customer: "Mia Carter", technician: "Noah" },
  { id: "CD-1042", device: "Dell Inspiron", problem: "No display when powered on.", status: "Waiting for parts", date: "16 Nov", customer: "Jon Bell", technician: "Eli" },
  { id: "CD-1039", device: "Custom desktop", problem: "Computer restarts during large games.", status: "Submitted", date: "15 Nov", customer: "Sofia Kim", technician: "Noah" },
  { id: "CD-1028", device: "Lenovo ThinkPad", problem: "Keyboard keys 5, 6 and 7 stopped responding.", status: "Completed", date: "12 Nov", customer: "Mia Carter", technician: "Eli" },
];

const statusClass: Record<Status, string> = {
  Submitted: "status-blue",
  "In progress": "status-orange",
  "Waiting for parts": "status-purple",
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

function Login({ onLogin }: { onLogin: (role: Role) => void }) {
  const [role, setRole] = useState<Role>("customer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [resetMessage, setResetMessage] = useState("");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Enter both an email address and password.");
      return;
    }
    onLogin(role);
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
            <p className="eyebrow">Welcome back</p>
            <h2>Sign in</h2>
          </div>

          <div className="role-switch" aria-label="Choose account type">
            <button type="button" className={role === "customer" ? "active" : ""} onClick={() => setRole("customer")}>Customer</button>
            <button type="button" className={role === "technician" ? "active" : ""} onClick={() => setRole("technician")}>Technician</button>
          </div>

          <label>
            Email address
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" />
          </label>
          {error && <p className="form-error">{error}</p>}

          <button className="primary-button login-button" type="submit">Sign in</button>
          {resetMessage && <p className="reset-message">{resetMessage}</p>}
          <button className="text-button" type="button" onClick={() => setResetMessage("Password reset instructions would be sent to the entered email.")}>Forgot password?</button>
          <p className="demo-hint">Demo: use any email and password, then choose a role.</p>
        </form>
      </section>
    </main>
  );
}

function Sidebar({ role, active, onNavigate, onLogout }: {
  role: Role;
  active: string;
  onNavigate: (value: string) => void;
  onLogout: () => void;
}) {
  const items = role === "customer"
    ? [
        { label: "Overview", icon: LayoutDashboard },
        { label: "My tickets", icon: Ticket },
      ]
    : [
        { label: "Overview", icon: LayoutDashboard },
        { label: "Assigned tickets", icon: Ticket },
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
          <span className="avatar">{role === "customer" ? "MC" : "NW"}</span>
          <span className="profile-copy"><strong>{role === "customer" ? "Mia Carter" : "Noah Williams"}</strong><small>{role === "customer" ? "Customer" : "Technician"}</small></span>
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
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
              <button type="button" className="notification-item">
                <span className="notification-dot" />
                <span><strong>CD-1048 moved to in progress</strong><small>18 Nov, 11:20</small></span>
              </button>
              <button type="button" className="notification-item">
                <span className="notification-dot muted" />
                <span><strong>Repair ticket submitted</strong><small>12 Nov, 14:08</small></span>
              </button>
            </div>
          )}
        </div>
        <div className="topbar-role">{role === "customer" ? "Customer" : "Technician"}</div>
      </div>
    </header>
  );
}

function StatusPill({ status }: { status: Status }) {
  return <span className={`status-pill ${statusClass[status]}`}><span />{status}</span>;
}

function CustomerDashboard({ tickets, onCreate, onSelect }: { tickets: RepairTicket[]; onCreate: () => void; onSelect: (ticket: RepairTicket) => void }) {
  const [filter, setFilter] = useState("All tickets");
  const visible = filter === "All tickets" ? tickets : tickets.filter((ticket) => ticket.status === filter);
  const active = tickets.filter((ticket) => ticket.status !== "Completed").length;

  return (
    <div className="dashboard customer-dashboard">
      <section className="welcome-row">
        <div>
          <p className="eyebrow">Tuesday, 18 November</p>
          <h1>Good afternoon, Mia</h1>
        </div>
        <button className="primary-button" onClick={onCreate}><Plus size={18} />New ticket</button>
      </section>

      <section className="summary-grid">
        <article className="summary-card">
          <div className="summary-icon blue"><Ticket size={19} /></div>
          <div><span>Active repairs</span><strong>{active}</strong></div>
        </article>
        <article className="summary-card">
          <div className="summary-icon orange"><Wrench size={19} /></div>
          <div><span>In progress</span><strong>{tickets.filter((ticket) => ticket.status === "In progress").length}</strong></div>
        </article>
        <article className="summary-card">
          <div className="summary-icon green"><Monitor size={19} /></div>
          <div><span>Completed</span><strong>{tickets.filter((ticket) => ticket.status === "Completed").length}</strong></div>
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
              <option>Submitted</option>
              <option>In progress</option>
              <option>Waiting for parts</option>
              <option>Completed</option>
            </select>
            <ChevronDown size={15} />
          </label>
        </div>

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
      </section>
    </div>
  );
}

function TechnicianDashboard({ tickets, setTickets }: {
  tickets: RepairTicket[];
  setTickets: React.Dispatch<React.SetStateAction<RepairTicket[]>>;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<RepairTicket | null>(tickets[0]);
  const [draftStatus, setDraftStatus] = useState<Status>(tickets[0]?.status ?? "Submitted");
  const [note, setNote] = useState("");
  const [savedNotes, setSavedNotes] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const filtered = useMemo(() => tickets.filter((ticket) =>
    `${ticket.id} ${ticket.device} ${ticket.customer} ${ticket.problem}`.toLowerCase().includes(query.toLowerCase())
  ), [tickets, query]);

  useEffect(() => {
    if (selected) setNote(savedNotes[selected.id] ?? "");
  }, [selected, savedNotes]);

  function selectTicket(ticket: RepairTicket) {
    setSelected(ticket);
    setDraftStatus(ticket.status);
  }

  function saveStatus() {
    if (!selected) return;
    setTickets((current) => current.map((ticket) => ticket.id === selected.id ? { ...ticket, status: draftStatus } : ticket));
    setSelected({ ...selected, status: draftStatus });
    setMessage(`Status saved as ${draftStatus}`);
    window.setTimeout(() => setMessage(""), 2400);
  }

  function saveNote() {
    if (!selected) return;
    setSavedNotes((current) => ({ ...current, [selected.id]: note.trim() }));
    setMessage(note.trim() ? "Note saved" : "Note cleared");
    window.setTimeout(() => setMessage(""), 2400);
  }

  return (
    <div className="dashboard technician-dashboard">
      <section className="welcome-row">
        <div>
          <p className="eyebrow">Tuesday, 18 November</p>
          <h1>Assigned repairs</h1>
        </div>
        <label className="search-box">
          <Search size={17} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tickets" />
          {query && <button type="button" className="search-clear" onClick={() => setQuery("")} aria-label="Clear search"><X size={14} /></button>}
        </label>
      </section>

      <section className="tech-overview">
        <article className="metric-card"><span>Assigned</span><strong>{tickets.filter((ticket) => ticket.status !== "Completed").length}</strong><small>open tickets</small></article>
        <article className="metric-card"><span>Waiting</span><strong>{tickets.filter((ticket) => ticket.status === "Waiting for parts").length}</strong><small>need parts</small></article>
        <article className="metric-card"><span>Finished</span><strong>{tickets.filter((ticket) => ticket.status === "Completed").length}</strong><small>this week</small></article>
      </section>

      <section className="workbench">
        <div className="ticket-worklist">
          <div className="worklist-header"><strong>Tickets</strong><span>{filtered.length}</span></div>
          {filtered.map((ticket) => (
            <button key={ticket.id} className={selected?.id === ticket.id ? "worklist-item active" : "worklist-item"} onClick={() => selectTicket(ticket)}>
              <div className="worklist-meta"><strong>{ticket.id}</strong><time>{ticket.date}</time></div>
              <span>{ticket.device}</span>
              <p>{ticket.customer}</p>
            </button>
          ))}
          {filtered.length === 0 && <div className="no-tickets"><Search size={18} /><span>No matching tickets</span></div>}
        </div>

        {selected ? (
          <article className="ticket-detail">
            <div className="detail-header">
              <div><p className="eyebrow">Repair ticket</p><h3>{selected.id}</h3></div>
              <StatusPill status={selected.status} />
            </div>
            <div className="detail-device">
              <div className="device-icon large"><Laptop size={25} /></div>
              <div><span>Device</span><strong>{selected.device}</strong></div>
            </div>
            <div className="detail-grid">
              <div><span>Customer</span><strong>{selected.customer}</strong></div>
              <div><span>Submitted</span><strong>{selected.date}, 09:42</strong></div>
            </div>
            <div className="problem-block">
              <span>Problem description</span>
              <p>{selected.problem}</p>
            </div>
            <div className="status-control">
              <label htmlFor="status">Update status</label>
              <div className="status-actions">
                <select id="status" value={draftStatus} onChange={(event) => setDraftStatus(event.target.value as Status)}>
                  <option>Submitted</option>
                  <option>In progress</option>
                  <option>Waiting for parts</option>
                  <option>Completed</option>
                </select>
                <button className="secondary-button" onClick={saveStatus}>Save</button>
              </div>
            </div>
            <div className="technician-note">
              <label htmlFor="technician-note">Technician note</label>
              <textarea id="technician-note" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Add a short update for the repair record" rows={3} />
              <button type="button" className="secondary-button note-button" onClick={saveNote}>Save note</button>
            </div>
          </article>
        ) : (
          <article className="ticket-detail empty-detail">Select a ticket to view details</article>
        )}
      </section>
      {message && <div className="toast" role="status"><span>✓</span>{message}</div>}
    </div>
  );
}

function NewTicketModal({ onClose, onCreate }: { onClose: () => void; onCreate: (ticket: RepairTicket) => void }) {
  const [device, setDevice] = useState("");
  const [problem, setProblem] = useState("");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!device.trim() || !problem.trim()) return;
    onCreate({
      id: `CD-${1049 + Math.floor(Math.random() * 100)}`,
      device: device.trim(),
      problem: problem.trim(),
      status: "Submitted",
      date: "18 Nov",
      customer: "Mia Carter",
    });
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
          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-button">Submit ticket</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TicketDetailModal({ ticket, onClose }: { ticket: RepairTicket; onClose: () => void }) {
  const stages: Status[] = ["Submitted", "In progress", "Waiting for parts", "Completed"];
  const currentIndex = ticket.status === "Waiting for parts" ? 2 : stages.indexOf(ticket.status);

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
  const [role, setRole] = useState<Role | null>(null);
  const [active, setActive] = useState(role === "customer" ? "Overview" : "Overview");
  const [tickets, setTickets] = useState(initialTickets);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCustomerTicket, setSelectedCustomerTicket] = useState<RepairTicket | null>(null);
  const [mobileNav, setMobileNav] = useState(false);

  if (!role) return <Login onLogin={(nextRole) => { setRole(nextRole); setActive("Overview"); }} />;

  return (
    <div className="app-shell">
      <div className={mobileNav ? "sidebar-wrap open" : "sidebar-wrap"} onClick={() => setMobileNav(false)}>
        <div onClick={(event) => event.stopPropagation()}>
          <Sidebar role={role} active={active} onNavigate={(value) => { setActive(value); setMobileNav(false); }} onLogout={() => setRole(null)} />
        </div>
      </div>
      <main className="main-area">
        <Header title={active} role={role} onMenu={() => setMobileNav(true)} />
        {role === "customer"
          ? <CustomerDashboard tickets={tickets.filter((ticket) => ticket.customer === "Mia Carter")} onCreate={() => setModalOpen(true)} onSelect={setSelectedCustomerTicket} />
          : <TechnicianDashboard tickets={tickets} setTickets={setTickets} />}
      </main>
      {modalOpen && <NewTicketModal onClose={() => setModalOpen(false)} onCreate={(ticket) => { setTickets((current) => [ticket, ...current]); setModalOpen(false); }} />}
      {selectedCustomerTicket && <TicketDetailModal ticket={selectedCustomerTicket} onClose={() => setSelectedCustomerTicket(null)} />}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
