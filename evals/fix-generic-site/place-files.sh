#!/usr/bin/env bash
# Puts the old website of this request into the folder you are in. It never replaces a file.
set -eu
from="$(cd "$(dirname "$0")/files" && pwd)"
(cd "$from" && find . -type f) | while IFS= read -r f; do
  if [ -e "$f" ]; then echo "$f is already here. Run this in an empty folder. Nothing was changed" >&2; exit 1; fi
done
cp -R "$from/." .
