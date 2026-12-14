# OPTION 1 Docker backend setup (recommended)

1. Make sure Docker Desktop is installed and running.

2. From the repository root, build and start the containers:

   ```bash docker compose up --build -d```

3. Check that the containers are running:

   ```bash docker compose ps```

4. The backend API is available at:

   http://localhost:3000

5. To view backend logs:

   ```bash docker compose logs -f backend ```

6. To stop the containers:

   ```bash docker compose down ```


# OPTION 2 Local backend setup

1. Start MariaDB or MySQL.

2. From the repository root, create the application database:
   ```bash mariadb -u root -p -e "CREATE DATABASE IF NOT EXISTS computer_doctor;" ```

3. From the repository root, create the application database and tables, then insert the seed data:

   ```bash
   mariadb -u root -p computer_doctor < src/backend/database/migrations/001_initial_schema.sql
   mariadb -u root -p computer_doctor < src/backend/database/migrations/002_admin_password_flag.sql
   mariadb -u root -p computer_doctor < src/backend/database/seed.sql
   ```

   Enter the database administrator password when prompted. If your local MariaDB
   administrator uses socket authentication, use `sudo mariadb computer_doctor < ...`
   instead (replace `...` with each SQL file path above).
4. In the MariaDB prompt, create a local application user and grant access:

   ```sql
   CREATE USER IF NOT EXISTS 'computer_doctor'@'localhost' IDENTIFIED BY 'choose-a-local-password';
   GRANT ALL PRIVILEGES ON computer_doctor.* TO 'computer_doctor'@'localhost';
   FLUSH PRIVILEGES;
   ```

   Choose a password for local development and use that same value in the backend
   `.env` file. Do not commit the `.env` file.
   
5. Copy `.env.example` to `.env` in this directory. Set `DB_PASSWORD` to the password
   chosen above, and set `JWT_SECRET` to a random value, for example the output of
   `openssl rand -hex 32`.
   
6. From `src/backend`, install dependencies and start the API:

   ```bash
   npm install
   npm run dev
   ```

The migration creates the tables used by the backend, and `seed.sql` inserts the
local seed data. If the database was created before the admin password-change feature,
apply `002_admin_password_flag.sql` once before starting the updated API. For an existing
Docker database, run this from the repository root:

```bash
docker exec -i computer-doctor-db mariadb -u root -proot computer_doctor < src/backend/database/migrations/002_admin_password_flag.sql
```
