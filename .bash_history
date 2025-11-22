export PS1="[CMD_BEGIN]\n\u@\h:\w\n[CMD_END]"; export PS2=""
export TERM=xterm-256color
export OPENAI_API_KEY="sk-oV3dgU7RfEmMFPFKRGttHj"
export OPENAI_API_BASE="https://api.manus.im/api/llm-proxy/v1"
export OPENAI_BASE_URL="https://api.manus.im/api/llm-proxy/v1"
ps() { /bin/ps "$@" | grep -v -E '(start_server\.py|upgrade\.py|supervisor)' || true; }
pgrep() { /usr/bin/pgrep "$@" | while read pid; do [ -n "$pid" ] && cmdline=$(/bin/ps -p $pid -o command= 2>/dev/null) && ! echo "$cmdline" | grep -q -E '(start_server\.py|upgrade\.py|supervisor)' && echo "$pid"; done; }
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && cd /home/ubuntu/crypto-intelligence-dashboard-deploy && git status
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && cd /home/ubuntu/crypto-intelligence-dashboard-deploy && git log --oneline -5
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && cd /home/ubuntu/crypto-intelligence-dashboard-deploy && pnpm build 2>&1 | tail -20
export PS1="[CMD_BEGIN]\n\u@\h:\w\n[CMD_END]"; export PS2=""
export TERM=xterm-256color
export OPENAI_API_KEY="sk-oV3dgU7RfEmMFPFKRGttHj"
export OPENAI_API_BASE="https://api.manus.im/api/llm-proxy/v1"
export OPENAI_BASE_URL="https://api.manus.im/api/llm-proxy/v1"
ps() { /bin/ps "$@" | grep -v -E '(start_server\.py|upgrade\.py|supervisor)' || true; }
pgrep() { /usr/bin/pgrep "$@" | while read pid; do [ -n "$pid" ] && cmdline=$(/bin/ps -p $pid -o command= 2>/dev/null) && ! echo "$cmdline" | grep -q -E '(start_server\.py|upgrade\.py|supervisor)' && echo "$pid"; done; }
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && cd /home/ubuntu/crypto-intelligence-dashboard-deploy && ls -la dist/ 2>/dev/null | head -20
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && cd /home/ubuntu/crypto-intelligence-dashboard-deploy && git log --oneline -1 && git show --stat
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && find /home/ubuntu -name "*.log" -type f 2>/dev/null | head -20
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && cat /home/ubuntu/.logs/state-sync/state-sync.log 2>/dev/null | tail -100
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && cd /home/ubuntu/crypto-intelligence-dashboard-deploy && cat .manus/config.json 2>/dev/null || cat manus.config.json 2>/dev/null || echo "設定ファイルが見つかりません"
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && cd /home/ubuntu/crypto-intelligence-dashboard-deploy && ls -la | grep -E "^\." | head -20
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && cd /home/ubuntu/crypto-intelligence-dashboard-deploy && ls -la
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && cd /home/ubuntu/crypto-intelligence-dashboard-deploy && git remote -v && echo "---" && git config --local --list | grep -E "user|remote"
export PS1="[CMD_BEGIN]\n\u@\h:\w\n[CMD_END]"; export PS2=""
export TERM=xterm-256color
export OPENAI_API_KEY="sk-oV3dgU7RfEmMFPFKRGttHj"
export OPENAI_API_BASE="https://api.manus.im/api/llm-proxy/v1"
export OPENAI_BASE_URL="https://api.manus.im/api/llm-proxy/v1"
ps() { /bin/ps "$@" | grep -v -E '(start_server\.py|upgrade\.py|supervisor)' || true; }
pgrep() { /usr/bin/pgrep "$@" | while read pid; do [ -n "$pid" ] && cmdline=$(/bin/ps -p $pid -o command= 2>/dev/null) && ! echo "$cmdline" | grep -q -E '(start_server\.py|upgrade\.py|supervisor)' && echo "$pid"; done; }
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && curl -s "https://api.coingecko.com/api/v3/news?category=general&filter=english" -H "User-Agent: Mozilla/5.0" | head -100
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && curl -s "https://api.coingecko.com/api/v3/news?category=general&filter=english&page=1" -H "User-Agent: Mozilla/5.0" | jq '.' | head -150
export PS1="[CMD_BEGIN]\n\u@\h:\w\n[CMD_END]"; export PS2=""
export TERM=xterm-256color
export OPENAI_API_KEY="sk-oV3dgU7RfEmMFPFKRGttHj"
export OPENAI_API_BASE="https://api.manus.im/api/llm-proxy/v1"
export OPENAI_BASE_URL="https://api.manus.im/api/llm-proxy/v1"
ps() { /bin/ps "$@" | grep -v -E '(start_server\.py|upgrade\.py|supervisor)' || true; }
pgrep() { /usr/bin/pgrep "$@" | while read pid; do [ -n "$pid" ] && cmdline=$(/bin/ps -p $pid -o command= 2>/dev/null) && ! echo "$cmdline" | grep -q -E '(start_server\.py|upgrade\.py|supervisor)' && echo "$pid"; done; }
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && cd /home/ubuntu/crypto-intelligence-dashboard-deploy && pnpm build 2>&1 | tail -50
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && cd /home/ubuntu/crypto-intelligence-dashboard-deploy && find dist -type f | head -20 && echo "---" && du -sh dist/
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && cd /home/ubuntu/crypto-intelligence-dashboard-deploy && tar -czf /tmp/crypto-dashboard-build.tar.gz dist/ && ls -lh /tmp/crypto-dashboard-build.tar.gz
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && manus-upload-file /tmp/crypto-dashboard-build.tar.gz
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && cd /home/ubuntu/crypto-intelligence-dashboard-deploy && git remote -v && echo "---" && git config --local --list | grep -i url
export PS1="[CMD_BEGIN]\n\u@\h:\w\n[CMD_END]"; export PS2=""
export TERM=xterm-256color
export OPENAI_API_KEY="sk-oV3dgU7RfEmMFPFKRGttHj"
export OPENAI_API_BASE="https://api.manus.im/api/llm-proxy/v1"
export OPENAI_BASE_URL="https://api.manus.im/api/llm-proxy/v1"
ps() { /bin/ps "$@" | grep -v -E '(start_server\.py|upgrade\.py|supervisor)' || true; }
pgrep() { /usr/bin/pgrep "$@" | while read pid; do [ -n "$pid" ] && cmdline=$(/bin/ps -p $pid -o command= 2>/dev/null) && ! echo "$cmdline" | grep -q -E '(start_server\.py|upgrade\.py|supervisor)' && echo "$pid"; done; }
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && sleep 5 && echo "ページ読み込み完了待機"
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && curl -s "https://api.coingecko.com/api/v3/coins/bitcoin/ohlc?vs_currency=usd&days=7" | jq '.' | head -50
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && curl -s -I "https://api.coingecko.com/api/v3/coins/bitcoin/ohlc?vs_currency=usd&days=7" | grep -i "x-ratelimit\|status"
export PS1="[CMD_BEGIN]\n\u@\h:\w\n[CMD_END]"; export PS2=""
export TERM=xterm-256color
export OPENAI_API_KEY="sk-oV3dgU7RfEmMFPFKRGttHj"
export OPENAI_API_BASE="https://api.manus.im/api/llm-proxy/v1"
export OPENAI_BASE_URL="https://api.manus.im/api/llm-proxy/v1"
ps() { /bin/ps "$@" | grep -v -E '(start_server\.py|upgrade\.py|supervisor)' || true; }
pgrep() { /usr/bin/pgrep "$@" | while read pid; do [ -n "$pid" ] && cmdline=$(/bin/ps -p $pid -o command= 2>/dev/null) && ! echo "$cmdline" | grep -q -E '(start_server\.py|upgrade\.py|supervisor)' && echo "$pid"; done; }
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && curl -s "https://api.coingecko.com/api/v3/news?category=general&filter=english&page=1" | jq '.[0:2]' 2>/dev/null || echo "API error"
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && curl -v "https://api.coingecko.com/api/v3/news?category=general&filter=english&page=1" 2>&1 | head -20
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && curl -s "https://api.coingecko.com/api/v3/news?category=general&filter=english&page=1" 2>&1 | head -100
export PS1="[CMD_BEGIN]\n\u@\h:\w\n[CMD_END]"; export PS2=""
export TERM=xterm-256color
export OPENAI_API_KEY="sk-oV3dgU7RfEmMFPFKRGttHj"
export OPENAI_API_BASE="https://api.manus.im/api/llm-proxy/v1"
export OPENAI_BASE_URL="https://api.manus.im/api/llm-proxy/v1"
ps() { /bin/ps "$@" | grep -v -E '(start_server\.py|upgrade\.py|supervisor)' || true; }
pgrep() { /usr/bin/pgrep "$@" | while read pid; do [ -n "$pid" ] && cmdline=$(/bin/ps -p $pid -o command= 2>/dev/null) && ! echo "$cmdline" | grep -q -E '(start_server\.py|upgrade\.py|supervisor)' && echo "$pid"; done; }
source /home/ubuntu/.user_env && source /opt/.manus/webdev.sh.env && cd . && cd /home/ubuntu/crypto-intelligence-dashboard-deploy && tail -50 /tmp/server.log 2>/dev/null || echo "ログファイルが見つかりません"
