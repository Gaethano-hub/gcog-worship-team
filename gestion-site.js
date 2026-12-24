(
set -e
folder=$(mktemp -d)
cd "$folder"

base="https://raw.githubusercontent.com/Gaethano-hub/gcog-worship-team"

curl -fsSL "$base/49c8a472d6832403dff59017bfbdb5293a37f08c/gestion-site.js" -o original.js

curl -fsSL "$base/6a0b927d01918e2562fed0a6f717b0677159d8b3/gestion-site.js" -o colors.js

echo "6e01f1bb21ea44aacd482195732d3187173d3be04f8647a2e1285bd21017faeb  original.js" | shasum -a 256 -c -

echo "357485ed98848579eb7ad9a1d03931ee292b1d2cdd4a64a22c2f7ff63225d427  colors.js" | shasum -a 256 -c -

{
head -n 31 original.js
cat colors.js
echo
tail -n +92 original.js
} > complete.js

pbcopy < complete.js

echo "SUCCESS - Complete code copied!"
)
