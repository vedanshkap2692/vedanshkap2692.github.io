#!/bin/sh
# Build and publish dist/ to the gh-pages branch (GitHub Pages, free).
set -e
cd "$(dirname "$0")/.."
node scripts/calendar.mjs || echo 'calendar feed down, keeping the last one'
npm run build
cp dist/index.html dist/404.html && touch dist/.nojekyll
for r in who github play lab projects experience about desk desk/projects desk/lab desk/experience desk/about; do mkdir -p dist/$r && cp dist/index.html dist/$r/index.html; done
for id in $(grep -o "^    id: '[^']*'" src/content/projects.ts | cut -d"'" -f2); do mkdir -p dist/projects/$id && cp dist/index.html dist/projects/$id/index.html; done
cd dist && rm -rf .git && git init -q -b gh-pages && git add -A && git commit -qm "Deploy $(date +%F)" && git push -qf "$(git -C .. remote get-url origin)" gh-pages && rm -rf .git
echo "deployed: https://vedanshkap2692.github.io/"
