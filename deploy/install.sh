#!/usr/bin/env bash
# Xurshida textile saytini Ubuntu/Debian VPS'ga, mavjud saytlar yoniga o'rnatadi.
#   sudo bash install.sh textile.sizning-domeningiz.uz
# Mavjud saytlar sozlamasi, tizimdagi Node.js va boshqa dasturlar o'zgartirilmaydi.
set -Eeuo pipefail
REPO=https://github.com/Omonboyev1998/xurshidatextile.git
NAME=xurshidatextile APP=/opt/xurshidatextile DATA=/var/lib/xurshidatextile ENVF=/etc/xurshidatextile.env NODE_DIR=/opt/xurshidatextile-node NODE_MAJOR=24
say() { printf '\n\033[1m%s\033[0m\n' "$*"; }
die() { printf '\n\033[31mXato: %s\033[0m\n' "$*" >&2; exit 1; }
trap 'printf "\nO‘rnatish %s-qatorda to‘xtadi. Tuzatib, qayta ishga tushirsa bo‘ladi.\n" "$LINENO" >&2' ERR

DOMAIN=${1:-}
[[ $EUID -eq 0 ]] || die "sudo bilan ishga tushiring"
[[ $DOMAIN =~ ^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$ ]] || die "subdomenni kichik harflarda yozing: sudo bash install.sh textile.domen.uz"
command -v apt-get >/dev/null || die "bu skript Ubuntu/Debian uchun. Tizimingiz: $(. /etc/os-release; echo "$PRETTY_NAME")"
command -v systemctl >/dev/null || die "systemd topilmadi"

say "1/7. Veb-server tekshirilmoqda"
if systemctl is-active --quiet nginx; then WEB=nginx
elif systemctl is-active --quiet apache2; then WEB=apache
elif [[ -n $(ss -Hltn '( sport = :80 or sport = :443 )') ]]; then
  ss -ltnp '( sport = :80 or sport = :443 )'; die "80/443-portni nginx yoki apache2 emas, yuqoridagi dastur band qilgan. Hech narsa o'zgartirilmadi, shu natijani yuboring"
else WEB=new; fi
CONF_N=/etc/nginx/conf.d/$NAME.conf CONF_A=/etc/apache2/sites-available/$NAME.conf
if grep -rlsF -- "$DOMAIN" /etc/nginx /etc/apache2 2>/dev/null | grep -vE "/$NAME(-le-ssl)?\.conf$" | grep -q .; then die "$DOMAIN boshqa sayt sozlamasida bor. Yangi subdomen tanlang"; fi
echo "Topildi: $WEB"

say "2/7. Kerakli dasturlar"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
PK=(git curl ca-certificates xz-utils certbot)
case $WEB in new) PK+=(nginx python3-certbot-nginx);; nginx) PK+=(python3-certbot-nginx);; apache) PK+=(python3-certbot-apache);; esac
apt-get install -y -q --no-upgrade "${PK[@]}"
[[ $WEB == new ]] && { WEB=nginx; systemctl enable --now nginx; }

say "3/7. Alohida Node.js $NODE_MAJOR ($NODE_DIR)"
if [[ ! -x $NODE_DIR/bin/node ]]; then
  case $(uname -m) in x86_64) A=x64;; aarch64) A=arm64;; *) die "protsessor turi qo'llanmaydi: $(uname -m)";; esac
  T=$(mktemp -d); U=https://nodejs.org/dist/latest-v$NODE_MAJOR.x
  curl -fsSL "$U/SHASUMS256.txt" -o "$T/sums"; F=$(awk -v a="linux-$A.tar.xz" 'index($2,a){print $2;exit}' "$T/sums"); [[ -n $F ]] || die "Node.js fayli topilmadi"
  curl -fSL "$U/$F" -o "$T/$F"; (cd "$T" && grep " $F\$" sums | sha256sum -c -)
  mkdir -p "$NODE_DIR"; tar -xJf "$T/$F" -C "$NODE_DIR" --strip-components=1; rm -rf "$T"
fi
export PATH=$NODE_DIR/bin:$PATH; node -v

say "4/7. Sayt kodi"
id "$NAME" &>/dev/null || useradd --system --home-dir "$DATA" --shell /usr/sbin/nologin "$NAME"
install -d -o "$NAME" -g "$NAME" -m 750 "$DATA"
if [[ -d $APP/.git ]]; then git -C "$APP" pull --ff-only; else git clone --depth 1 "$REPO" "$APP"; fi
(cd "$APP" && npm ci --omit=dev --no-audit --no-fund)
if ! (cd "$APP" && node -e "import('sharp').catch(()=>process.exit(1))"); then
  echo "sharp bu protsessorda ishlamaydi, o'rniga Ubuntu'ning libvips-tools paketi qo'yiladi"
  apt-get install -y -q --no-upgrade --no-install-recommends libvips-tools
fi

say "5/7. Xizmat"
if [[ -f $ENVF ]]; then PORT=$(sed -n 's/^PORT=//p' "$ENVF"); sed -i "s#^SITE_URL=.*#SITE_URL=https://$DOMAIN#" "$ENVF"
else
  PORT=3210; while [[ -n $(ss -Hltn "( sport = :$PORT )") ]]; do PORT=$((PORT + 1)); done
  (umask 027; printf 'NODE_ENV=production\nHOST=127.0.0.1\nPORT=%s\nDATA_DIR=%s\nSITE_URL=https://%s\n# Yangi so‘rovlar Telegramga ham kelishi uchun:\n#TELEGRAM_BOT_TOKEN=\n#TELEGRAM_CHAT_ID=\n' "$PORT" "$DATA" "$DOMAIN" > "$ENVF"); chown root:"$NAME" "$ENVF"
fi
unit() { cat <<U
[Service]
User=$NAME
WorkingDirectory=$APP
EnvironmentFile=$ENVF
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
ReadWritePaths=$DATA
U
}
{ printf '[Unit]\nDescription=Xurshida textile sayti\nAfter=network.target\n\n'; unit; printf 'ExecStart=%s/bin/node --disable-warning=ExperimentalWarning server.js\nRestart=on-failure\nRestartSec=3\n\n[Install]\nWantedBy=multi-user.target\n' "$NODE_DIR"; } > /etc/systemd/system/$NAME.service
{ printf '[Unit]\nDescription=Xurshida textile zaxira nusxasi\n\n'; unit; printf 'Type=oneshot\nExecStart=%s/bin/node --disable-warning=ExperimentalWarning scripts/backup.js\n' "$NODE_DIR"; } > /etc/systemd/system/$NAME-backup.service
printf '[Unit]\nDescription=Xurshida textile kunlik zaxira\n\n[Timer]\nOnCalendar=*-*-* 03:20:00\nPersistent=true\n\n[Install]\nWantedBy=timers.target\n' > /etc/systemd/system/$NAME-backup.timer
cat > /usr/local/bin/xurshida <<U
#!/usr/bin/env bash
# xurshida admin <login> | update | backup | logs | restart
set -euo pipefail
[[ \$EUID -eq 0 ]] || exec sudo "\$0" "\$@"
export PATH=$NODE_DIR/bin:\$PATH; cd $APP
case "\${1:-}" in
  admin) set -a; . $ENVF; set +a; exec runuser -u $NAME -- $NODE_DIR/bin/node --disable-warning=ExperimentalWarning scripts/admin.js "\${2:-}";;
  update) systemctl start $NAME-backup; git pull --ff-only; npm ci --omit=dev --no-audit --no-fund; systemctl restart $NAME; for _ in {1..30}; do curl -fsS http://127.0.0.1:$PORT/healthz 2>/dev/null && { echo ' - yangilandi'; exit 0; }; sleep 1; done; echo 'Sayt javob bermadi:'; journalctl -u $NAME -n 30 --no-pager; exit 1;;
  backup) systemctl start $NAME-backup; journalctl -u $NAME-backup -n 2 --no-pager -o cat;;
  logs) journalctl -u $NAME -n 100 --no-pager;;
  restart) systemctl restart $NAME;;
  *) echo "Buyruqlar: admin <login>, update, backup, logs, restart";;
esac
U
chmod 755 /usr/local/bin/xurshida
systemctl daemon-reload; systemctl enable -q "$NAME" "$NAME-backup.timer"; systemctl restart "$NAME"; systemctl start "$NAME-backup.timer"
for _ in {1..20}; do curl -fsS "http://127.0.0.1:$PORT/healthz" &>/dev/null && break; sleep 1; done
curl -fsS "http://127.0.0.1:$PORT/healthz" >/dev/null || { journalctl -u "$NAME" -n 30 --no-pager; die "sayt ishga tushmadi"; }

say "6/7. $DOMAIN ulanmoqda ($WEB)"
if [[ $WEB == nginx && ! -f $CONF_N ]] || { [[ $WEB == nginx ]] && ! grep -qF "server_name $DOMAIN;" "$CONF_N"; }; then
  cat > "$CONF_N" <<U
server {
    listen 80;
    server_name $DOMAIN;
    client_max_body_size 160m;
    location / {
        proxy_pass http://127.0.0.1:$PORT;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Forwarded-For \$remote_addr;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 120s;
    }
}
U
  # Ba'zi serverlarda uzun domen nomi nginx jadvaliga sig'maydi: joyini kerakligicha kattalashtiramiz
  for B in 64 128 256; do
    OUT=$(nginx -t 2>&1 || true); [[ $OUT == *'increase server_names_hash_bucket_size'* ]] || break
    grep -rqsE '^[[:space:]]*server_names_hash_bucket_size' /etc/nginx/nginx.conf /etc/nginx/conf.d /etc/nginx/sites-enabled --exclude="$NAME.conf" && break
    sed -i '/^server_names_hash_bucket_size/d' "$CONF_N"; sed -i "1i server_names_hash_bucket_size $B;" "$CONF_N"
  done
  nginx -t || { mv "$CONF_N" "/root/$NAME.nginx.xato"; die "nginx sozlamasi o'tmadi (sababi yuqoridagi [emerg] qatorda). Yangi fayl olib tashlandi, mavjud saytlarga ta'sir yo'q"; }
  systemctl reload nginx
elif [[ $WEB == apache ]] && ! grep -qsF "ServerName $DOMAIN" "$CONF_A"; then
  a2enmod -q proxy proxy_http headers
  cat > "$CONF_A" <<U
<VirtualHost *:80>
    ServerName $DOMAIN
    ProxyPreserveHost On
    ProxyAddHeaders Off
    RequestHeader set X-Forwarded-For expr=%{REMOTE_ADDR}
    RequestHeader set X-Forwarded-Proto expr=%{REQUEST_SCHEME}
    ProxyPass /.well-known/acme-challenge/ !
    ProxyPass / http://127.0.0.1:$PORT/
    ProxyPassReverse / http://127.0.0.1:$PORT/
</VirtualHost>
U
  a2ensite -q "$NAME"
  apache2ctl configtest || { a2dissite -q "$NAME"; die "apache sozlamasi o'tmadi. Yangi sayt o'chirildi, mavjud saytlarga ta'sir yo'q"; }
  systemctl reload apache2
fi

say "7/7. HTTPS sertifikati"
SSL="certbot --$WEB -d $DOMAIN --redirect"
if getent ahosts "$DOMAIN" >/dev/null; then
  if $SSL; then HTTPS=1; else HTTPS=0; fi
else HTTPS=0; fi

say "Administrator"
N=$(set -a; . "$ENVF"; cd "$APP"; runuser -u "$NAME" -- "$NODE_DIR/bin/node" --disable-warning=ExperimentalWarning -e "import('./src/db.js').then(m=>console.log(m.db.prepare('SELECT count(*) c FROM users').get().c))")
if [[ $N == 0 ]]; then read -rp "Yangi login (masalan, xurshida): " L </dev/tty; xurshida admin "$L" </dev/tty; fi

say "Tayyor"
if [[ $HTTPS == 1 ]]; then printf 'Sayt:  https://%s\nPanel: https://%s/admin\n' "$DOMAIN" "$DOMAIN"
else printf 'Sayt o‘rnatildi, lekin HTTPS hali yo‘q. DNS’da %s uchun A yozuv shu serverga qaraganini tekshiring va keyin yozing:\n  sudo %s\nPanelga kirish faqat HTTPS yoqilgach ishlaydi.\n' "$DOMAIN" "$SSL"; fi
