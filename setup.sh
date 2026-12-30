#!/bin/sh
set -eu
cd "$(dirname "$0")"
npm ci
echo "See README.md for environment setup."
