# Homefolio on EC2

This guide assumes a Linux instance running Node.js 22.22.1, npm, Git and PM2 under the application user. Use a persistent PostgreSQL database. The included Compose file runs PostgreSQL only.

## Get the release

For a new installation, run these commands once.

```bash
git clone --branch main https://github.com/mustafa-aws-lab/Aws-budget-sharing-app.git
cd Aws-budget-sharing-app
cp -n .env.example .env
chmod 600 .env
```

For an existing checkout, check for local changes and confirm that you are on main before pulling. Keep the existing environment file and database.

```bash
git status -sb
git switch main && git pull --ff-only origin main
```

## Configure the server

Edit the server's private `.env` before building. Keep secrets out of Git.

- Point `DATABASE_URL` and `DIRECT_URL` at the same PostgreSQL database and schema. Use a direct connection for migrations.
- Set `AUTH_URL` to the public HTTPS origin. Keep the existing `AUTH_SECRET` on upgrades. For a new install, generate one with `openssl rand -base64 32`.
- Set `RESEND_API_KEY` and `RESET_EMAIL_FROM` with a verified sender to enable password reset emails.
- If using the included PostgreSQL container, configure `POSTGRES_PASSWORD` and the matching connection strings, then run `docker compose up -d postgres`. Skip this for an external database.

## Build and migrate

Back up the database before upgrading. Allow a maintenance window for an in-place rebuild. Run from the project root. Stop if any command fails.

```bash
npm ci --include=dev &&
npm run build &&
npx prisma migrate deploy
```

The migrations add password recovery fields and the Receipt table. Uploaded images are stored in PostgreSQL, so include them in your backup and storage plans.

## Run the application

For a new PM2 application behind a reverse proxy on this instance, run the following.

```bash
pm2 start npm --name homefolio -- start -- --hostname 127.0.0.1 --port 3000
pm2 save
```

For an existing application, use its actual PM2 process name.

```bash
pm2 restart homefolio --update-env
```

Check the app and database locally.

```bash
curl -fsS http://127.0.0.1:3000/api/health
```

Expect `{"status":"ok"}`. If it fails, check `pm2 logs homefolio --lines 50` and the database settings.

## HTTPS and receipt uploads

For Nginx on the same host, merge these directives into the existing HTTPS site. Keep your domain and certificate configuration. The 6 MB request limit allows room for a 5 MB photo and form data.

```nginx
client_max_body_size 6m;
location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_buffering off;
}
```

Run `sudo nginx -t && sudo systemctl reload nginx`. Verify the public health endpoint, sign in, and test adding and viewing a receipt. If another proxy sits in front of Nginx, check its request limit and trusted forwarding configuration too.
