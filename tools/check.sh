#!/usr/bin/env bash
# The release check: everything that must pass before anything is shown to anyone.
#   tools/check.sh            all of it (about 10 minutes: the full first-read playthrough is the long pole)
#   tools/check.sh --quick    the same without the full first-read playthrough (each chapter is still played, skipping)
#   tools/check.sh -j 2       how many playthroughs run side by side (default 3)
# What it runs:
#   build --check, vo-measure --check                       index.html and the voice table are up to date with src/ and vo/ (and the build's own checks pass)
#   jscheck.py tools/*.js                                    no // note in the middle of a line has swallowed code in the test tools either
#   classify-test.js, save-test.js, devices.js               the mark classifier; save, resume, skip and voice loading; six screens
#   engine-test.js                                           the marker, the pen alone, leaf turns, taped pieces, kept pages, notes, gate hooks, rings, doodle gary, contents page
#   play.js (the whole game, a first read)                   every gate drawn the way it asks, her lines never skipped
#   play.js --seen --one --ch <each chapter> [--miss]        each chapter alone, with a stray mark first at every gate and without
#   play.js --seen --one --ch <chapter> --route <each>       every authored test route at a gate that has them (TRIES in the chapter), and none
#   play.js --extra tools/toys-chapter.js --ch toys [--route none]   a page of each toy, played, and left alone
# Logs and screens go in a fresh folder (printed at the end). Exit status: 0 if everything passed, 1 if anything failed.
# Everything it starts (node, the test servers inside it, the browsers) carries a marker in its environment, and is stopped by pid when it's done,
# when it fails, or when you interrupt the check. Nothing else is touched.
set -u
cd "$(dirname "$0")/.." || exit 1
JOBS=3; QUICK=0
while [ $# -gt 0 ]; do case "$1" in --quick) QUICK=1 ;; -j) shift; JOBS="$1" ;; *) echo "unknown option: $1"; exit 2 ;; esac; shift; done
RUN="dncheck-$$-$(date +%s)"; OUT="${TMPDIR:-/tmp}/$RUN"; mkdir -p "$OUT"
START=$(date +%s); declare -a NAMES=() PIDS=() T0=() LIMIT=() RESULT=() SECS=()

# ---- stopping what we started, by pid ----
# every process a step starts inherits DN_CHECK (this run) and DN_STEP (the step): node, the test server inside it, and the browser playwright
# starts (in a process group of its own, so killing node's group isn't enough). ours [step] lists their pids; nothing without the marker is touched
ours() { local p; for p in /proc/[0-9]*; do p=${p#/proc/}; [ "$p" = "$$" ] && continue; local e; e=$(tr '\0' '\n' 2>/dev/null < "/proc/$p/environ") || continue
  grep -qx "DN_CHECK=$RUN" <<< "$e" || continue; [ -n "${1:-}" ] && ! grep -qx "DN_STEP=$1" <<< "$e" && continue; echo "$p"; done; }
stop_pids() { [ $# -eq 0 ] && return 0; kill -TERM "$@" 2>/dev/null; local i p left; for i in 1 2 3 4 5 6; do left=(); for p in "$@"; do kill -0 "$p" 2>/dev/null && left+=("$p"); done; [ ${#left[@]} -eq 0 ] && return 0; sleep .5; done
  kill -KILL "${left[@]}" 2>/dev/null; return 0; }
cleanup() { local p; p=$(ours); [ -n "$p" ] && stop_pids $p; return 0; }
trap 'echo; echo "interrupted: stopping what the check started"; cleanup; exit 130' INT TERM
trap cleanup EXIT

# ---- running a step: in the background, in its own process group, with a time limit ----
start() { # start <name> <seconds allowed> <command...>
  local name="$1" lim="$2"; shift 2
  DN_CHECK="$RUN" DN_STEP="$name" setsid "$@" > "$OUT/$name.log" 2>&1 < /dev/null &
  NAMES+=("$name"); PIDS+=("$!"); T0+=("$(date +%s)"); LIMIT+=("$lim"); RESULT+=(""); SECS+=(""); }
running() { local n=0 i; for i in "${!PIDS[@]}"; do [ -z "${RESULT[$i]}" ] && n=$((n + 1)); done; echo $n; }
reap() { # note every step that has finished (or run out of time), and stop anything it left behind
  local i now pid rc p; now=$(date +%s)
  for i in "${!PIDS[@]}"; do [ -n "${RESULT[$i]}" ] && continue; pid=${PIDS[$i]}
    if ! kill -0 "$pid" 2>/dev/null; then wait "$pid"; rc=$?; RESULT[$i]=$([ $rc -eq 0 ] && echo PASS || echo "FAIL($rc)")
    elif [ $((now - T0[$i])) -gt "${LIMIT[$i]}" ]; then kill -TERM -- "-$pid" 2>/dev/null; sleep 1; kill -KILL -- "-$pid" 2>/dev/null; wait "$pid" 2>/dev/null; RESULT[$i]="FAIL(over ${LIMIT[$i]}s)"
    else continue; fi
    SECS[$i]=$((now - T0[$i])); p=$(ours "${NAMES[$i]}"); [ -n "$p" ] && stop_pids $p
    printf '  %-34s %-18s %4ss\n' "${NAMES[$i]}" "${RESULT[$i]}" "${SECS[$i]}"
  done; return 0; }
step() { # step <name> <seconds> <command...>: one at a time (for the checks that time things)
  start "$@"; while [ "$(running)" -gt 0 ]; do sleep 1; reap; done; }
pool() { # pool <name> <seconds> <command...>: side by side, at most $JOBS at once
  while [ "$(running)" -ge "$JOBS" ]; do sleep 1; reap; done; start "$@"; }

echo "release check ($RUN): logs in $OUT"
echo "  (checks that time things run one at a time first; then the playthroughs, $JOBS side by side)"
step build          60  python3 tools/build.py --check
step lint-tools     30  python3 tools/jscheck.py tools/*.js
step vo-table       60  python3 tools/vo-measure.py --check
step classify      120  node tools/classify-test.js
step engine        300  node tools/engine-test.js
step save          300  node tools/save-test.js
step devices       600  node tools/devices.js --out "$OUT/devices"

CHS=$(python3 -c "import sys; sys.path.insert(0, 'tools'); import build, glob; print(' '.join(f.split('/')[-1][:-3] for f in sorted(glob.glob('src/chapters/*.js'), key=build.order)))")
[ $QUICK -eq 0 ] && pool play-full 1500 node tools/play.js --out "$OUT/play-full"
for ch in $CHS; do
  pool "play-$ch" 900 node tools/play.js --seen --one --ch "$ch" --out "$OUT/play-$ch"
  pool "play-$ch-miss" 900 node tools/play.js --seen --one --ch "$ch" --miss --out "$OUT/play-$ch-miss"
  ROUTES=$(python3 -c "import sys; sys.path.insert(0, 'tools'); import jscheck; s = open('src/chapters/$ch.js').read(); print(' '.join(sorted(jscheck.top_keys(s, 'TRIES'))) if 'const TRIES' in s else '')" 2>/dev/null)
  for r in $ROUTES none; do [ -z "$ROUTES" ] && break
    pool "play-$ch-route-$r" 900 node tools/play.js --seen --one --ch "$ch" --route "$r" --out "$OUT/play-$ch-route-$r"; done
done
for r in path none; do # the toys (RUB, PEEL, LIFT), on a test chapter of their own: played by their own paths, and left alone
  pool "play-toys-$r" 600 node tools/play.js --extra tools/toys-chapter.js --ch toys $([ "$r" = none ] && echo --route none) --out "$OUT/play-toys-$r"; done
while [ "$(running)" -gt 0 ]; do sleep 1; reap; done

# ---- the summary ----
echo; echo "summary ($(( $(date +%s) - START ))s):"; FAILS=0
for i in "${!NAMES[@]}"; do n=${NAMES[$i]}; r=${RESULT[$i]}; L="$OUT/$n.log"; note=""
  case "$n" in
    build|vo-table|lint-tools) note=$(tail -n 1 "$L") ;;
    classify) note=$(grep -cE '^\w+ +100%' "$L")"/7 kinds at 100%" ;;
    save) note="$(grep -c '^ok' "$L") ok, $(grep -c '^FAIL' "$L") failed" ;;
    devices) note="$(grep -c '"gateOpened":true' "$L") screens: gate opened, errors: $(grep -c '"errors":\[' "$L")" ;;
    play-*) note="$(grep -c '^gate ' "$L") gates; $(grep -E 'the end at|done:|STUCK|FAILED' "$L" | tail -n 1 | cut -c1-70)" ;;
  esac
  printf '  %-4s %-30s %5ss  %s\n' "$([ "$r" = PASS ] && echo ok || echo FAIL)" "$n" "${SECS[$i]}" "$note"
  if [ "$r" != PASS ]; then FAILS=$((FAILS + 1)); echo "       --- last lines of $L ---"; tail -n 8 "$L" | cut -c1-200 | sed 's/^/       /'; fi
done
echo; if [ $FAILS -eq 0 ]; then echo "RELEASE CHECK PASSED (${#NAMES[@]} steps)"; else echo "RELEASE CHECK FAILED: $FAILS of ${#NAMES[@]} steps"; fi
echo "logs and screens: $OUT"
exit $([ $FAILS -eq 0 ] && echo 0 || echo 1)
