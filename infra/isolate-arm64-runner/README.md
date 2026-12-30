# PrepSpaces Native ARM64 Execution Runner (`ioi/isolate` v2.7 + cgroup v2)

Minimal, zero-Judge0, native **`linux/arm64`** code-execution runner supporting **only** Python, Java, C++, and JavaScript for Oracle Cloud Always Free Ampere A1 (`2 OCPUs`, `12 GB RAM`, **₹0**).

## Why This Exists
Official Judge0 CE Docker images (`1.13.1`, `compilers:1.4.0`) publish **`linux/amd64` only** and depend on legacy cgroup v1. This runner compiles pinned upstream **`ioi/isolate` `v2.7`** (`8f185bb37f`) natively on Ubuntu 24.04 ARM64 with official `python3`, `openjdk-21-jdk-headless`, `g++`, and `nodejs` packages — **zero QEMU emulation, zero unofficial privileged Judge0 forks**.

## Required OCI Provisioning (Owner Step — Strictly ₹0)
1. Create an Oracle Cloud Always Free account (set a **$1 Budget Alert** as a safety net).
2. Provision a **Compute Instance**:
   - **Shape:** `VM.Standard.A1.Flex` (`2 OCPUs`, `12 GB RAM` — within Always Free allowance)
   - **Image:** Ubuntu 24.04 Minimal (`aarch64` / ARM64)
   - **VCN Security List:** Allow SSH (`22`) from your IP only. Do **NOT** open port `8080` publicly.
3. Copy `infra/isolate-arm64-runner/` to the VM and run `sudo bash setup_oci_arm64.sh`.
4. Front `127.0.0.1:8080` with **Cloudflare Tunnel + Cloudflare Access Service Token** (`cloudflared-config.example.yml`). Do not expose port `8080` directly.
5. Configure **staging Worker secrets only** (never production!):
   - `ISOLATE_RUNNER_URL` = private HTTPS Tunnel hostname (`https://...`)
   - `ISOLATE_RUNNER_TOKEN` = `RUNNER_AUTH_TOKEN` from `/etc/prepspaces-runner/runner.env`
   - `ISOLATE_CF_ACCESS_CLIENT_ID` & `ISOLATE_CF_ACCESS_CLIENT_SECRET` = Cloudflare Access Service Token
   - Keep `DSA_EXECUTION_ENABLED="false"` until **all 4 languages × 88 problems + sandbox-escape tests pass**.

## Security Notes
- **No unrestricted `--privileged` Docker mode:** Uses `--cap-drop=ALL` with scoped caps strictly required by `ioi/isolate` v2.7, `--read-only` root filesystem, and dedicated `tmpfs` mounts. *(For maximum host isolation, run `server.mjs` + `isolate` inside a dedicated systemd unit with `Delegate=yes` for native cgroup v2 delegation.)*
- **IPv4 + IPv6 Egress Firewall:** `setup_oci_arm64.sh` blocks metadata (`169.254.169.254`, `fd00:ec2::254`) and RFC1918/ULA/link-local ranges on `DOCKER-USER` and persists them via `netfilter-persistent save`.
- **Syscall Filtering:** Upstream `ioi/isolate` v2.7 does not ship a seccomp-bpf syscall allowlist by default; pair it with dedicated-VM isolation and consider adding a custom seccomp profile during live ARM64 hardening.
- **On-Host Gates:** `setup_oci_arm64.sh` executes `isolate --check-config -vv` and `isolate-check-environment` (when packaged) on the target Linux ARM64 host.
