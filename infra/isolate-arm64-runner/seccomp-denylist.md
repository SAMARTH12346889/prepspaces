# Syscall Restriction Layer (Defense-in-Depth Alongside Upstream `ioi/isolate` v2.7)

Upstream `ioi/isolate` v2.7 isolates student code using Linux namespaces (PID, mount, IPC, UTS, network), `chroot`, unprivileged UID switching, cgroup v2 resource limits, and dropped capabilities — **it does not enable a `seccomp-bpf` syscall filter by default**.

Before enabling `DSA_EXECUTION_ENABLED="true"` on a live ARM64 host, apply **one** of these outer syscall restrictions and verify all 4 runtimes (`python3`, `java`, `g++`, `node`) still run cleanly:

1. **Docker outer seccomp profile** (if running containerized): start from Docker's default seccomp profile and additionally deny:
   - `ptrace`, `process_vm_readv`, `process_vm_writev`
   - `kexec_load`, `kexec_file_load`, `init_module`, `finit_module`, `delete_module`
   - `reboot`, `swapon`, `swapoff`, `acct`, `sethostname`, `setdomainname`
   - `bpf`, `perf_event_open`, `userfaultfd`, `io_uring_setup`, `io_uring_enter`, `io_uring_register`
   - `personality` (non-default execution domains)
2. **Native systemd unit** (`prepspaces-isolate-runner.service`): add `SystemCallArchitectures=native` and `SystemCallFilter=~@clock @cpu-emulation @debug @module @obsolete @raw-io @reboot @swap` after validating `isolate` startup on Ubuntu 24.04 `aarch64`.

*(Note: Live kernel/seccomp enforcement MUST be tested directly on the OCI ARM64 Linux kernel before student traffic is enabled.)*
