#!/bin/sh
set -e

node dist/database/migrate.js

exec node dist/server.js
