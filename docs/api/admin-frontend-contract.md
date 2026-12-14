# Admin frontend API notes

The admin portal is available at `/Computer-doctor/admin/` on GitHub Pages and
`http://localhost:5173/Computer-doctor/admin/` in local Vite development. Admin login uses the existing login endpoint.
The backend returns the first-login flag and provides the password-change endpoint.
Apply `002_admin_password_flag.sql` to existing databases before starting the updated API.

## Admin login

`POST /api/auth/login` returns the boolean `has_to_change_pass` on the `user` object:

```json
{
  "user": {
    "user_id": 1,
    "email": "admin@example.com",
    "role": "admin",
    "has_to_change_pass": true
  },
  "token": "..."
}
```

When this flag is `true`, the frontend requires a password change before opening the
dashboard. The API also blocks admin technician-creation requests until the password
has been changed.

## Change the initial admin password

`POST /api/auth/change-password` requires the logged-in admin's Bearer token and accepts:

```json
{
  "new_password": "a-new-password-with-at-least-8-characters"
}
```

The backend hashes the password, sets `has_to_change_pass` to `false`, and returns HTTP
200 with `{"message":"Password updated."}`. The account is derived from the token rather
than accepting a user ID from the browser.

## Add a technician

`POST /api/admin/technicians` requires an admin Bearer token and accepts:

```json
{
  "email": "technician@example.com",
  "password": "temporary-password",
  "first_name": "Taylor",
  "last_name": "Reed",
  "phone": "040123456",
  "hire_date": "2026-11-30"
}
```

The existing backend route is `POST /api/admin/technicians`. It requires an admin
Bearer token and all six fields above. The backend creates the user and technician
profile in one transaction, hashing the password. It returns HTTP 201 with:

```json
{
  "message": "Technician created successfully.",
  "technician": {
    "user_id": 2,
    "technician_id": 1,
    "email": "technician@example.com"
  }
}
```

The endpoint returns 400 for missing input, 401 for a missing or invalid token, 403 for
non-admin users or admins who have not changed their initial password, and 500 for other
creation failures.
