#!/bin/sh
# Builds a copy of the site that works from any sub-folder (used for the claude.ai preview link).
set -e
rm -rf out && PREVIEW=1 npx next build && PREVIEW=1 node scripts/postbuild.mjs
rm -rf ../site-preview && cp -r out ../site-preview && cd ../site-preview
rm -f _headers && mv _next nx
grep -rl "_next/" --include=*.html --include=*.js --include=*.css . | xargs sed -i 's#_next/#nx/#g'
rm -rf nx/static/*/_*Manifest.js
