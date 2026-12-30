# PrepSpaces Local Judge0 CE v1.13.1 Setup (Hyper-V on `X:` Drive)

## Step 1 — Manual BIOS Setting (Owner Only)
Reboot your **ASUS Z97-PRO** into UEFI BIOS (press `Del` or `F2`), change **only**:
- **Advanced → CPU Configuration → Intel Virtualization Technology → Enabled**
- Save & Exit (`F10`).

Confirm in Windows PowerShell:
```powershell
(Get-CimInstance Win32_Processor).VirtualizationFirmwareEnabled  # Must be True
```

## Step 2 — Enable Hyper-V & Create Isolated VM on `X:`
Run in **Administrator PowerShell**:
```powershell
Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Hyper-V -All
# Reboot when prompted
```

Create an isolated **Ubuntu 22.04 LTS** Generation 2 VM stored strictly on `X:\VMs\prepspaces-judge0`:
- **vCPUs:** `4`
- **Memory:** `6144 MB` (static, dynamic memory disabled for predictable `isolate` limits)
- **Disk:** `40 GB` VHDX at `X:\VMs\prepspaces-judge0\judge0.vhdx`
- **Secure Boot:** Microsoft UEFI Certificate Authority (for Ubuntu)
- **Integration Services:** Disable Guest Services / clipboard file copy; **do NOT share Windows drives**.

## Step 3 — Configure `cgroup v1` & Install Docker inside Ubuntu 22.04
```bash
sudo apt update && sudo apt install -y ca-certificates curl openssl
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker "$USER"

# Force cgroup v1 (required by Judge0 CE v1.13.1 isolate)
sudo sed -i 's/^GRUB_CMDLINE_LINUX="\(.*\)"/GRUB_CMDLINE_LINUX="\1 systemd.unified_cgroup_hierarchy=0"/' /etc/default/grub
sudo update-grub
sudo reboot
```

## Step 4 — Start Hardened Judge0 CE v1.13.1
Copy `infra/judge0-local/` into the VM (no PrepSpaces secrets!), then:
```bash
chmod +x setup_ubuntu_judge0.sh
./setup_ubuntu_judge0.sh
```

After Docker images finish pulling, lock down container egress on the VM:
```bash
sudo iptables -I DOCKER-USER -o eth0 -m conntrack --ctstate NEW -j DROP
```

## Step 5 — Run Live 4-Language + Hidden-Test + Sandbox Suite
From your Windows repo (using an SSH local port forward `ssh -L 2358:127.0.0.1:2358 user@<vm-ip>` — NEVER exposing port `2358` publicly!):
```powershell
$env:JUDGE0_BASE_URL="http://127.0.0.1:2358"
$env:JUDGE0_AUTH_TOKEN="<AUTHN_TOKEN from judge0.conf>"
node scripts/test_judge0_live.mjs
```
