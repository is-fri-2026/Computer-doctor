# Local backend setup

1. Start MariaDB or MySQL.
2. From the repository root, create the application database and tables:

   ```bash
   mariadb -u root -p < src/backend/database/schema.sql
   ```

   Enter the database administrator password when prompted. If your local MariaDB
   administrator uses socket authentication, use `sudo mariadb < src/backend/database/schema.sql`
   instead.
3. In the MariaDB prompt, create a local application user and grant access:

   ```sql
   CREATE USER IF NOT EXISTS 'computer_doctor'@'localhost' IDENTIFIED BY 'choose-a-local-password';
   GRANT ALL PRIVILEGES ON computer_doctor.* TO 'computer_doctor'@'localhost';
   FLUSH PRIVILEGES;
   ```

   Choose a password for local development and use that same value in the backend
   `.env` file. Do not commit the `.env` file.
4. Copy `.env.example` to `.env` in this directory. Set `DB_PASSWORD` to the password
   chosen above, and set `JWT_SECRET` to a random value, for example the output of
   `openssl rand -hex 32`.
5. From `src/backend`, install dependencies and start the API:

   ```bash
   npm install
   npm run dev
   ```

The schema creates the columns used by registration, login and customer ticket APIs.
The SQL uses `IF NOT EXISTS`, so rerunning it does not drop existing tables or data.
