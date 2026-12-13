#!/bin/sh
# The BZTP symbol is fetched from the site rather than kept in this repo.
# The music comes from the SpeedNet project (Pixabay track, not in git): copy it to music/ and run music_edit.py.
mkdir -p "$(dirname "$0")/web/assets"
curl -sL -o "$(dirname "$0")/web/assets/bztp-symbol.png" https://www.bztpsoftware.com/bztp-symbol.png
