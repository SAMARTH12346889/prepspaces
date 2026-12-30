#!/usr/bin/env bash
# PrepSpaces DSA Arena — Local Ubuntu 22.04 Judge0 CE v1.13.1 Setup & Hardening Script
# Run inside the dedicated Ubuntu 22.04 LTS Hyper-V VM ONLY (never on a production host).
set -euo pipefail

echo "=== 1. Verify cgroup v1 (required by Judge0 CE v1.13.1 isolate) ==="
CGROUP_VER="$(docker info --format '{{.CgroupVersion}}' 2>/dev/null || echo 'missing')"
if [[ "$CGROUP_VER" != "1" ]]; then
  echo "[BLOCKED] Docker CgroupVersion is '$CGROUP_VER' (expected '1')."
  echo "Run:"
  echo '  sudo sed -i '\''s/^GRUB_CMDLINE_LINUX="\(.*\)"/GRUB_CMDLINE_LINUX="\1 systemd.unified_cgroup_hierarchy=0"/'\'' /etc/default/grub'
  echo "  sudo update-grub && sudo reboot"
  exit 1
fi
echo "[OK] Docker Cgroup Version: 1"

echo "=== 2. Generate fresh local-only secrets into judge0.conf ==="
if [[ ! -f judge0.conf ]]; then
  TOKEN="$(openssl rand -hex 32)"
  PG_PW="$(openssl rand -hex 24)"
  RD_PW="$(openssl rand -hex 24)"
  sed \
    -e "s/REPLACE_WITH_64_CHAR_RANDOM_HEX/${TOKEN}/" \
    -e "s/REPLACE_WITH_STRONG_RANDOM_PG_PASSWORD/${PG_PW}/" \
    -e "s/REPLACE_WITH_STRONG_RANDOM_REDIS_PASSWORD/${RD_PW}/" \
    judge0.conf.example > judge0.conf
  chmod 600 judge0.conf
  echo "[OK] Created hardened judge0.conf (mode 600). Save AUTHN_TOKEN safely for test_judge0_live.mjs."
else
  echo "[OK] judge0.conf already exists (leaving untouched)."
fi

echo "=== 3. Start pinned Judge0 CE v1.13.1 stack (localhost-only 127.0.0.1:2358) ==="
docker compose up -d
sleep 8

echo "=== 4. Verify worker cgroup mount inside actual Judge0 worker ==="
docker compose exec -T worker bash -c "ls -la /sys/fs/cgroup/memory /sys/fs/cgroup/cpu | head -n 10"

echo "=== 5. Verify /about and /config_info with X-Auth-Token ==="
AUTHN_TOKEN="$(grep '^AUTHN_TOKEN=' judge0.conf | cut -d= -f2-)"
curl -fsS -H "X-Auth-Token: ${AUTHN_TOKEN}" http://127.0.0.1:2358/about | cat
echo ""
curl -fsS -H "X-Auth-Token: ${AUTHN_TOKEN}" http://127.0.0.1:2358/config_info | cat
echo ""

echo "=== DONE ==="
echo "Recommended host egress drop (run as root on VM after images are pulled):"
echo "  sudo iptables -I DOCKER-USER -o eth0 -m conntrack --ctstate NEW -j DROP"
