#!/bin/bash
# The EpicBook on one server: Amazon Linux 2023, EC2 user data. It takes a few minutes.
# To follow it on the server: sudo tail -f /var/log/epicbook-setup.log
#
# Leave DB_HOST empty to install MySQL on this server too.
# For an existing database (section 6 onward), set DB_HOST and DB_SECRET_ID. The secret in AWS Secrets Manager
# holds {"username": "...", "password": "..."}, and the server needs an IAM role that may read it.
REPO_URL="https://github.com/pravinmishraaws/theepicbook-aws.git"
DB_HOST=""
DB_SECRET_ID=""
ASSET_BASE_URL=""

set -euo pipefail
umask 077
exec > >(tee -a /var/log/epicbook-setup.log) 2>&1
trap 'echo "Setup stopped at line $LINENO"' ERR
APP=/opt/theepicbook

echo "1. Programs"
dnf install -y git nginx openssl jq
dnf install -y nodejs24 nodejs24-npm || dnf install -y nodejs22 nodejs22-npm
[ -x /usr/bin/node ] || ln -s "$(ls /usr/bin/node-2* | tail -1)" /usr/bin/node
[ -x /usr/bin/npm ] || ln -s "$(ls /usr/bin/npm-2* | tail -1)" /usr/bin/npm

echo "2. The app"
id epicbook >/dev/null 2>&1 || useradd --system --home-dir "$APP" --shell /sbin/nologin epicbook
[ -d "$APP/.git" ] || git clone --depth 1 "$REPO_URL" "$APP"
cd "$APP"
npm ci --omit=dev
chown -R root:epicbook "$APP"
chmod -R u=rwX,g=rX,o= "$APP"

if [ ! -f /etc/epicbook.env ]; then
  if [ -z "$DB_HOST" ]; then
    echo "3. MySQL on this server"
    rpm --import https://repo.mysql.com/RPM-GPG-KEY-mysql-2025 https://repo.mysql.com/RPM-GPG-KEY-mysql-2023
    dnf install -y https://dev.mysql.com/get/mysql84-community-release-el9-1.noarch.rpm
    dnf install -y mysql-community-server
    # Settings for a small server with 1 GB of memory
    printf '[mysqld]\nbind-address=127.0.0.1\nmysqlx=OFF\nperformance_schema=OFF\ninnodb_buffer_pool_size=128M\n' > /etc/my.cnf.d/epicbook.cnf
    chmod 644 /etc/my.cnf.d/epicbook.cnf
    grep -q '^!includedir /etc/my.cnf.d' /etc/my.cnf || echo '!includedir /etc/my.cnf.d' >> /etc/my.cnf
    systemctl enable --now mysqld
    ROOT_PASSWORD="Aa1.$(openssl rand -hex 16)"
    DB_USER=epicbook
    DB_PASSWORD="Aa1.$(openssl rand -hex 16)"
    FIRST_PASSWORD=$(grep 'temporary password' /var/log/mysqld.log | tail -1 | awk '{print $NF}')
    MYSQL_PWD="$FIRST_PASSWORD" mysql --connect-expired-password -uroot -e "ALTER USER 'root'@'localhost' IDENTIFIED BY '$ROOT_PASSWORD';"
    printf '[client]\nuser=root\npassword=%s\n' "$ROOT_PASSWORD" > /root/.my.cnf
    mysql --defaults-file=/root/.my.cnf -e "CREATE DATABASE IF NOT EXISTS bookstore; CREATE USER 'epicbook'@'%' IDENTIFIED BY '$DB_PASSWORD'; GRANT ALL ON bookstore.* TO 'epicbook'@'%';"
    DB_HOST=127.0.0.1
  else
    echo "3. Using the database at $DB_HOST"
    SECRET=$(aws secretsmanager get-secret-value --secret-id "$DB_SECRET_ID" --query SecretString --output text)
    DB_USER=$(jq -r .username <<< "$SECRET")
    DB_PASSWORD=$(jq -r .password <<< "$SECRET")
  fi
  # Only root can read this file. systemd gives the values to the app.
  # Single quotes keep characters such as # and $ as they are. A password must not contain a single quote.
  cat > /etc/epicbook.env <<EOF
PORT=8080
DB_HOST='$DB_HOST'
DB_USER='$DB_USER'
DB_PASSWORD='$DB_PASSWORD'
DB_NAME=bookstore
ASSET_BASE_URL='$ASSET_BASE_URL'
EOF
fi

echo "4. The books"
(set -a; . /etc/epicbook.env; set +a; npm run --silent db:setup)

echo "5. Start as a service"
install -m 644 deploy/epicbook.service /etc/systemd/system/epicbook.service
install -m 644 deploy/nginx.conf /etc/nginx/conf.d/epicbook.conf
nginx -t
systemctl daemon-reload
systemctl enable --now epicbook nginx
systemctl restart nginx

for _ in $(seq 30); do
  if curl -fs http://localhost/health/ready; then echo; echo "The shop is open"; exit 0; fi
  sleep 2
done
echo "The shop did not answer. Look at: journalctl -u epicbook"
exit 1
