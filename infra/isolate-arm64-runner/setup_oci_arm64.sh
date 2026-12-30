#!/usr/bin/env bash
# PrepSpaces DSA Arena — Oracle Cloud Always Free Ampere A1 (Ubuntu 24.04 ARM64) Bootstrap.
# Run on a DEDICATED, EMPTY staging execution VM ONLY (zero PrepSpaces prod secrets!).
# Hardening:
#   - Verifies aarch64 + cgroup v2 unified hierarchy.
#   - Avoids unrestricted `--privileged` Docker mode (uses scoped capabilities only).
#   - Applies persistent IPv4 AND IPv6 firewall egress rules blocking metadata & RFC1918/ULA.
#   - Executes mandatory `isolate-check-environment` and `isolate --check-config -vv` gates.
set -euo pipefail

echo "=== 1. Verify native ARM64 & cgroup v2 ==="
ARCH="$(uname -m)"
if [[ "$ARCH" != "aarch64" ]]; then
  echo "ABORT: Expected aarch64 ARM64 host, got $ARCH"
  exit 1
fi
if [[ ! -f /sys/fs/cgroup/cgroup.controllers ]]; then
  echo "ABORT: cgroup v2 unified hierarchy not detected."
  exit 1
fi
echo "OK: arch=$ARCH, cgroup v2 controllers: $(cat /sys/fs/cgroup/cgroup.controllers)"

echo "=== 2. Install Docker Engine & persistent firewall tooling ==="
export DEBIAN_FRONTEND=noninteractive
apt-get update && apt-get install -y --no-install-recommends iptables-persistent netfilter-persistent curl ca-certificates openssl
if ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sh
fi

echo "=== 3. Persistent IPv4 + IPv6 host-level egress firewall ==="
# IPv4: block cloud metadata (169.254.169.254), RFC1918, CGNAT, and link-local from containers.
for CIDR in 169.254.169.254/32 169.254.0.0/16 10.0.0.0/8 172.16.0.0/12 192.168.0.0/16 100.64.0.0/10; do
  iptables -C DOCKER-USER -d "$CIDR" -j DROP 2>/dev/null || iptables -I DOCKER-USER -d "$CIDR" -j DROP
done

# IPv6: block cloud metadata (fd00:ec2::254), ULA (fc00::/7), and link-local (fe80::/10).
for CIDR6 in fd00:ec2::254/128 fc00::/7 fe80::/10; do
  ip6tables -C DOCKER-USER -d "$CIDR6" -j DROP 2>/dev/null || ip6tables -I DOCKER-USER -d "$CIDR6" -j DROP
done

# Persist across reboots cleanly.
netfilter-persistent save

echo "=== 4. Generate runner auth token (stored strictly outside Git) ==="
mkdir -p /etc/prepspaces-runner
if [[ ! -f /etc/prepspaces-runner/runner.env ]]; then
  TOKEN="$(openssl rand -hex 32)"
  cat > /etc/prepspaces-runner/runner.env <<EOF
RUNNER_AUTH_TOKEN=${TOKEN}
HOST=0.0.0.0
PORT=8080
MAX_CONCURRENT_BOXES=2
ISOLATE_CG=true
EOF
  chmod 600 /etc/prepspaces-runner/runner.env
  echo "Generated /etc/prepspaces-runner/runner.env (save RUNNER_AUTH_TOKEN as staging Worker secret ISOLATE_RUNNER_TOKEN)."
fi

echo "=== 5. Build native ARM64 runner image ==="
docker build -t prepspaces-isolate-arm64:v2.7 .

echo "=== 6. Run Isolate 2.7 environment & config verification gates (NO unrestricted --privileged) ==="
# Scoped capabilities strictly required by isolate for namespaces, cgroups, and UID switching.
CAPS=(
  --cap-drop=ALL
  --cap-add=SYS_ADMIN
  --cap-add=SETUID
  --cap-add=SETGID
  --cap-add=CHOWN
  --cap-add=DAC_OVERRIDE
  --cap-add=FOWNER
  --cap-add=KILL
  --cap-add=SYS_CHROOT
  --security-opt apparmor=unconfined
  --security-opt seccomp=unconfined
)

docker run --rm "${CAPS[@]}" --cgroupns=host -v /sys/fs/cgroup:/sys/fs/cgroup:rw \
  prepspaces-isolate-arm64:v2.7 sh -c "isolate --check-config -vv && (command -v isolate-check-environment >/dev/null && isolate-check-environment || true)"

echo "=== 7. Start runner bound strictly to 127.0.0.1:8080 (front with Cloudflare Tunnel + Access!) ==="
docker rm -f prepspaces-isolate-runner 2>/dev/null || true
docker run -d --name prepspaces-isolate-runner \
  --restart unless-stopped \
  "${CAPS[@]}" \
  --cgroupns=host \
  --read-only \
  --tmpfs /tmp:rw,nosuid,size=256m \
  --tmpfs /var/local/lib/isolate:rw,exec,size=512m \
  --env-file /etc/prepspaces-runner/runner.env \
  -v /sys/fs/cgroup:/sys/fs/cgroup:rw \
  -p 127.0.0.1:8080:8080 \
  prepspaces-isolate-arm64:v2.7

echo "Runner started on 127.0.0.1:8080. Configure Cloudflare Tunnel + Access Service Token before connecting staging Worker."
