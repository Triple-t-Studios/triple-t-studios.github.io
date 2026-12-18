# WASH ARCADE reVCDOS hosting image.
# Builds from the upstream MIT-licensed reVCDOS project; it is not copied into GitHub Pages.
FROM python:3.11-slim

ENV PYTHONUNBUFFERED=1
WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends git ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Pull the upstream game server and client files.
RUN git clone --depth 1 https://github.com/Lolendor/reVCDOS.git .

RUN pip install --no-cache-dir -r requirements.txt

# Render supplies PORT; server.py listens on 0.0.0.0.
EXPOSE 10000
CMD ["sh", "-c", "python server.py --port \"\${PORT:-10000}\" --packed \"\${PACKED_URL:-https://folder.morgen.qzz.io/revcdos.bin}\""]
