# The EpicBook

The online bookstore of EpicReads, used in the AWS courses. You put it on AWS, step by step. All books and authors are invented, and an order is only a demo: nothing is paid.

**Built with:** Node.js, Express, Handlebars, Sequelize and MySQL 8.4. The app listens on port 8080.

## Run it on one server
You need Node.js 22 or newer and MySQL 8.4 (8.0 works the same way).

1. Install the packages: `npm ci --omit=dev`
2. Create a database user in MySQL. Choose your own password:
   ```sql
   CREATE DATABASE bookstore;
   CREATE USER 'epicbook'@'%' IDENTIFIED BY 'YOUR_OWN_PASSWORD';
   GRANT ALL ON bookstore.* TO 'epicbook'@'%';
   ```
3. Copy `.env.example` to `.env` and write your values in it. Never put `.env` in Git.
4. Load the tables and books: `npm run db:setup`

   Or load them by hand, in this order:
   ```bash
   mysql -h YOUR_DB_HOST -u epicbook -p < db/BuyTheBook_Schema.sql
   mysql -h YOUR_DB_HOST -u epicbook -p < db/author_seed.sql
   mysql -h YOUR_DB_HOST -u epicbook -p < db/books_seed.sql
   ```
5. Start the shop: `npm start`, then open `http://YOUR_SERVER:8080`

## Settings
| Name | What it does |
|---|---|
| `PORT` | Port of the app. Normally 8080 |
| `DB_HOST`, `DB_PORT` | Address of the database |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Database name and login |
| `DB_SSL` | Encrypted connection to Amazon RDS. On by itself for an RDS address |
| `ASSET_BASE_URL` | S3 or CloudFront address for design files and covers. Empty: the server sends them |
| `SERVER_NAME` | Text for the "Served by" label. Empty: the server finds its own name |

## Useful addresses
- `/health` says that this server is running. Use it for the load balancer.
- `/health/ready` also checks the database. Use it when you look for a fault.
- The label at the bottom of each page shows which server answered.

## Good to know
- All visitors share one cart. It is stored in the database, so every server shows the same one.
- `deploy/` holds the launch script, the systemd service and the Nginx settings.
- `docs/SECTIONS.md` lists what each course section starts from.

## When something does not work
| You see | Check |
|---|---|
| The page does not open at all | Security group, and `systemctl status nginx` |
| 502 Bad Gateway | The app is not running: `journalctl -u epicbook -n 50` |
| "The shop cannot reach its database" | `curl localhost:8080/health/ready` shows the reason |
| `ER_ACCESS_DENIED_ERROR` | `DB_USER` and `DB_PASSWORD` |
| `ETIMEDOUT` | Security group of the database, or a wrong `DB_HOST` |
| `PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED` | The database is on another server without encryption. Use Amazon RDS, or MySQL on the same server |
| "The shelves are empty" | Run `npm run db:setup` |
