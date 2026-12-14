import React, { useState } from "react";
import { KeyRound, UserPlus, Users } from "lucide-react";
import { apiRequest } from "./api";

type CreatedTechnician = {
  email: string;
  name: string;
  id: number;
};

type AdminDashboardProps = {
  token: string;
  email: string;
};

type TechnicianResponse = {
  technician: {
    user_id: number;
    technician_id: number;
    email: string;
  };
};

export default function AdminDashboard({ token, email }: AdminDashboardProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [technicianEmail, setTechnicianEmail] = useState("");
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [hireDate, setHireDate] = useState("");
  const [addedTechnicians, setAddedTechnicians] = useState<CreatedTechnician[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function addTechnician(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsSubmitting(true);

    try {
      const response = await apiRequest<TechnicianResponse>("/api/admin/technicians", {
        method: "POST",
        token,
        body: {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          email: technicianEmail.trim(),
          password: temporaryPassword,
          phone: phone.trim(),
          hire_date: hireDate,
        },
      });

      const technician = response.technician;
      if (
        !technician ||
        !Number.isInteger(technician.user_id) ||
        !Number.isInteger(technician.technician_id) ||
        typeof technician.email !== "string"
      ) {
        throw new Error("The API returned an unexpected technician response.");
      }

      setAddedTechnicians((current) => [{
        id: technician.technician_id,
        email: technician.email,
        name: `${firstName.trim()} ${lastName.trim()}`,
      }, ...current]);
      setFirstName("");
      setLastName("");
      setTechnicianEmail("");
      setTemporaryPassword("");
      setPhone("");
      setHireDate("");
      setNotice(`${firstName.trim()} ${lastName.trim()} can now sign in as a technician.`);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "The technician account could not be created.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="dashboard admin-dashboard">
      <section className="welcome-row">
        <div>
          <p className="eyebrow">Repair desk administration</p>
          <h1>Technician accounts</h1>
        </div>
        <span className="admin-account"><KeyRound size={15} />{email}</span>
      </section>

      <section className="summary-grid admin-summary-grid">
        <article className="summary-card">
          <div className="summary-icon blue"><Users size={19} /></div>
          <div><span>Added this session</span><strong>{addedTechnicians.length}</strong></div>
        </article>
        <article className="summary-card admin-summary-note">
          <div className="summary-icon green"><UserPlus size={19} /></div>
          <div><span>Team access</span><strong>Admin managed</strong></div>
        </article>
      </section>

      <section className="admin-content-grid">
        <article className="content-card admin-form-card">
          <div className="card-header">
            <div>
              <p className="eyebrow">New team member</p>
              <h3>Add a technician</h3>
            </div>
            <div className="summary-icon blue"><UserPlus size={18} /></div>
          </div>
          <form className="admin-technician-form" onSubmit={addTechnician}>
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
            <label>
              Email address
              <input required type="email" autoComplete="email" value={technicianEmail} onChange={(event) => setTechnicianEmail(event.target.value)} placeholder="technician@example.com" />
            </label>
            <label>
              Temporary password
              <input required type="password" minLength={8} autoComplete="new-password" value={temporaryPassword} onChange={(event) => setTemporaryPassword(event.target.value)} placeholder="At least 8 characters" />
            </label>
            <label>
              Phone
              <input required type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Technician phone number" />
            </label>
            <label>
              Hire date
              <input required type="date" value={hireDate} onChange={(event) => setHireDate(event.target.value)} />
            </label>
            <p className="admin-form-hint">Share the temporary password with the technician securely. They can sign in using the Technician option.</p>
            {error && <p className="form-error" role="alert">{error}</p>}
            {notice && <p className="admin-success" role="status">{notice}</p>}
            <button className="primary-button" type="submit" disabled={isSubmitting}>
              <UserPlus size={16} />{isSubmitting ? "Adding technician..." : "Add technician"}
            </button>
          </form>
        </article>

        <article className="content-card admin-added-card">
          <div className="card-header">
            <div>
              <p className="eyebrow">This session</p>
              <h3>Recently added</h3>
            </div>
          </div>
          {addedTechnicians.length === 0 ? (
            <div className="admin-empty">Technicians you add here will appear in this list.</div>
          ) : (
            <ul className="admin-technician-list">
              {addedTechnicians.map((technician) => (
                <li key={technician.id}>
                  <span className="avatar">{technician.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</span>
                  <span className="admin-technician-details"><strong>{technician.name}</strong><small>{technician.email}</small></span>
                  <span className="admin-role-tag">Technician</span>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>
    </div>
  );
}

export function AdminPasswordChange({
  onChangePassword,
  onLogout,
}: {
  onChangePassword: (newPassword: string) => Promise<void>;
  onLogout: () => void;
}) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (newPassword.length < 8) {
      setError("Choose a password with at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onChangePassword(newPassword);
    } catch (changeError) {
      setError(changeError instanceof Error ? changeError.message : "The password could not be changed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-page admin-password-page">
      <section className="login-brand-panel" aria-label="Computer Doctor introduction">
        <div className="brand">
          <span className="brand-mark"><KeyRound size={18} /></span>
          <span>Computer Doctor</span>
        </div>
        <div className="brand-copy">
          <p className="eyebrow">First sign-in</p>
          <h1>One quick security step.</h1>
          <p>Set a new password before opening the technician administration desk.</p>
        </div>
        <p className="brand-footer">Service desk · Ljubljana</p>
      </section>
      <section className="login-form-panel">
        <form className="login-card" onSubmit={submit}>
          <div className="login-heading">
            <p className="eyebrow">Temporary password</p>
            <h2>Choose a new password</h2>
          </div>
          <p className="password-change-copy">Your administrator account is set to require a password update on first login.</p>
          <label>
            New password
            <input required type="password" minLength={8} autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
          </label>
          <label>
            Confirm new password
            <input required type="password" minLength={8} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button login-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Updating password..." : "Update password"}
          </button>
          <button className="text-button" type="button" onClick={onLogout}>Sign out</button>
        </form>
      </section>
    </main>
  );
}
