# Admin frontend API contract

The admin screens use these API shapes. They are a frontend integration contract;
the backend routes still need to be implemented before admin actions will work.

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

`POST /api/auth/change-password` requires the logged-in admin's Bearer token and accepts:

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
  "last_name": "Reed"
}
```

The backend should create the `users` row with the `technician` role and the related
`technicians` profile in one transaction, hashing the password. On success, return
HTTP 201 with:

```json
{
  "technician": {
    "user_id": 2,
    "email": "technician@example.com",
    "first_name": "Taylor",
    "last_name": "Reed"
  }
}
```

Expected errors are 400 for invalid input, 401 for a missing or invalid token, 403 for
non-admin users, and 409 when the email already exists. The frontend shows the API's
error message rather than treating a failed request as successful.
