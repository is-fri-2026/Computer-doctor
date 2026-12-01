# Admin frontend API notes

The admin portal is available at `/Computer-doctor/admin/` on GitHub Pages and
`http://localhost:5173/Computer-doctor/admin/` in local Vite development. Admin login uses the existing login endpoint.
The backend currently supports technician creation, but the first-login password
flag and password-change endpoint described below still need backend implementation.

## Admin login

`POST /api/auth/login` keeps the existing login request and response. For admin accounts,
include the boolean `has_to_change_pass` on the returned `user` object:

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

The frontend blocks access to the admin dashboard when this flag is `true`.

## Change the initial admin password

`POST /api/auth/change-password` should require the logged-in admin's Bearer token and accept:

```json
{
  "new_password": "a-new-password-with-at-least-8-characters"
}
```

The backend should hash the password, set `has_to_change_pass` to `false`, and return a
HTTP 200 JSON response such as `{"message":"Password updated."}`. The endpoint must derive
the account from the token rather than accepting a user ID from the browser.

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

The backend currently returns 400 for missing input, 401 for a missing or invalid token,
403 for non-admin users, and 500 for other creation failures.
