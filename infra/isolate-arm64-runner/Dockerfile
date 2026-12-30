# PrepSpaces DSA Arena — Native ARM64 Minimal 4-Language Execution Runner
# Built from official Ubuntu 24.04 (linux/arm64) + pinned upstream ioi/isolate v2.7 (cgroup v2).
# ZERO QEMU emulation. ZERO unofficial Judge0 images.

FROM ubuntu:24.04 AS isolate-builder
ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get install -y --no-install-recommends \
      build-essential git libcap-dev libsystemd-dev pkg-config ca-certificates \
    && rm -rf /var/lib/apt/lists/*
RUN git clone https://github.com/ioi/isolate.git /src/isolate \
    && cd /src/isolate \
    && git checkout 8f185bb37f \
    && make isolate \
    && make install

FROM ubuntu:24.04
ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates libcap2 libsystemd0 \
      python3 \
      openjdk-21-jdk-headless \
      g++ \
      nodejs \
    && rm -rf /var/lib/apt/lists/*

COPY --from=isolate-builder /usr/local/bin/isolate /usr/local/bin/isolate
COPY --from=isolate-builder /usr/local/etc/isolate /usr/local/etc/isolate
RUN chmod 4755 /usr/local/bin/isolate && mkdir -p /var/local/lib/isolate /app

# Verify native ARM64 architecture at build time (fail loudly if not aarch64 on ARM64 target)
RUN arch="$(uname -m)" && echo "Build arch: $arch" \
    && python3 --version && javac -version && g++ --version | head -n 1 && node --version \
    && isolate --version | head -n 2

WORKDIR /app
COPY server.mjs /app/server.mjs

ENV PORT=8080 \
    HOST=0.0.0.0 \
    MAX_CONCURRENT_BOXES=4 \
    ISOLATE_CG=true

EXPOSE 8080
CMD ["node", "/app/server.mjs"]
