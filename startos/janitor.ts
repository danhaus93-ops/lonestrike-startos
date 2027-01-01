// The share-log janitor, as on Umbrel. ckpool deletes none of its files: a
// .workinfo per block template (about 1 GB a day, read by nothing) and a
// .sharelog per template that got shares, one folder per block. Every quarter
// of an hour, this removes files in block folders by their own date (.workinfo
// after WORKINFO_MINUTES, share logs after KEEP_HOURS; the dashboard reads the
// last two hours), then block folders that are empty, except the newest one
// (ckpool makes it once per block), and empties ckpool.log past LOG_MAX_MB.
// Only folders named like a block (8 hex digits) are touched, never ckpool's
// pool/ and users/ stats.
export const janitorScript = (logDir: string) => `
trap 'exit 0' TERM INT
L=${logDir}
B='[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'
echo "[janitor] keeping $KEEP_HOURS hours of share logs, $WORKINFO_MINUTES minutes of workinfo files, ckpool.log up to $LOG_MAX_MB MB"
while :; do
  w=$(find "$L" -mindepth 2 -maxdepth 2 -path "$L/$B/*" -type f -name '*.workinfo' -mmin +"$WORKINFO_MINUTES" -print -exec rm -f {} + | wc -l)
  [ "$w" -gt 0 ] && echo "[janitor] removed $w workinfo files older than $WORKINFO_MINUTES minutes"
  s=$(find "$L" -mindepth 2 -maxdepth 2 -path "$L/$B/*" -type f -mmin +$((KEEP_HOURS * 60)) -print -exec rm -f {} + | wc -l)
  [ "$s" -gt 0 ] && echo "[janitor] removed $s share log files older than $KEEP_HOURS hours"
  c=$(find "$L" -mindepth 1 -maxdepth 1 -type d -name "$B" | sort | tail -n 1)
  n=0
  for d in $(find "$L" -mindepth 1 -maxdepth 1 -type d -name "$B" -mmin +120); do
    [ "$d" = "$c" ] && continue
    rmdir "$d" 2>/dev/null && n=$((n + 1))
  done
  [ "$n" -gt 0 ] && echo "[janitor] removed $n empty block folders"
  if [ -f "$L/ckpool.log" ] && [ "$(stat -c %s "$L/ckpool.log")" -gt $((LOG_MAX_MB * 1048576)) ]; then
    : > "$L/ckpool.log"
    echo "[janitor] ckpool.log passed $LOG_MAX_MB MB, emptied it"
  fi
  sleep 900 & wait $!
done
`
