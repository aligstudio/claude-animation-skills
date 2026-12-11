#!/bin/sh
# The SpeedNet logo is the company's trademark, so it is not kept in this repo: fetch it before rendering.
mkdir -p "$(dirname "$0")/web/assets"
curl -sL -o "$(dirname "$0")/web/assets/speednet-logo.svg" https://speednet.com.tr/storage/images/logo/footer-logo.svg
