#!/bin/bash
# Ensures a persistent self-signed "Recordly Developer" certificate exists in the
# macOS login keychain. Running this once (or at build time) keeps the code
# signature stable across rebuilds so macOS TCC does not revoke permissions.

CERT_NAME="Recordly Developer"

# Exit early if the certificate is already trusted
if security find-identity -v -p codesigning 2>&1 | grep -q "\"$CERT_NAME\""; then
  echo "[cert] '$CERT_NAME' already present — skipping creation."
  exit 0
fi

echo "[cert] Creating self-signed certificate '$CERT_NAME' …"

TMP_DIR=$(mktemp -d)
CONFIG="$TMP_DIR/cert.conf"
KEY="$TMP_DIR/cert.key"
CERT_PEM="$TMP_DIR/cert.pem"
CERT_P12="$TMP_DIR/cert.p12"
PASS="recordly-dev-cert"

cat > "$CONFIG" << 'CONF'
[req]
default_bits       = 2048
prompt             = no
default_md         = sha256
distinguished_name = dn
x509_extensions    = v3_ca

[dn]
CN = Recordly Developer
O  = Recordly
C  = US

[v3_ca]
subjectKeyIdentifier   = hash
authorityKeyIdentifier = keyid:always,issuer
basicConstraints       = critical, CA:true
keyUsage               = critical, digitalSignature, keyCertSign
extendedKeyUsage       = codeSigning
CONF

# Generate 10-year self-signed certificate
openssl req -x509 -newkey rsa:2048 -keyout "$KEY" -out "$CERT_PEM" \
  -days 3650 -nodes -config "$CONFIG" 2>/dev/null

# Bundle into PKCS#12
openssl pkcs12 -export -out "$CERT_P12" -inkey "$KEY" -in "$CERT_PEM" \
  -passout "pass:$PASS" 2>/dev/null

# Import private key + certificate into login keychain
security import "$CERT_P12" \
  -k ~/Library/Keychains/login.keychain-db \
  -P "$PASS" \
  -T /usr/bin/codesign

# Trust for code signing (may prompt for password / Touch ID once)
security add-trusted-cert \
  -d -r trustRoot -p codeSign \
  -k ~/Library/Keychains/login.keychain-db \
  "$CERT_PEM"

rm -rf "$TMP_DIR"

echo "[cert] Done. Verifying …"
security find-identity -v -p codesigning | grep "$CERT_NAME" && \
  echo "[cert] Certificate is trusted and ready." || \
  echo "[cert] WARNING: certificate was imported but may not be trusted yet."
