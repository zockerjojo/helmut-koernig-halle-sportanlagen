#!/bin/bash
# Richtet den Kiosk-Helfer auf dem Raspberry Pi ein. Einmal im Terminal ausführen:
#   curl -sL https://xn--helmut-krnig-halle-sportanlagen-edd.de/Pi/einrichten.sh | bash
# Für das Tablet im Eissportzentrum mit ESZ dahinter:
#   curl -sL https://xn--helmut-krnig-halle-sportanlagen-edd.de/Pi/einrichten.sh | bash -s ESZ
set -e
SEITE="https://xn--helmut-krnig-halle-sportanlagen-edd.de"
# Welche Halle? Ohne Angabe die Helmut-Körnig-Halle, mit "ESZ" das Eissportzentrum.
if [ "${1:-}" = "ESZ" ]; then TABLET="$SEITE/ESZ/Tablet/"; HALLE="Eissportzentrum"; else TABLET="$SEITE/Tablet/"; HALLE="Helmut-Körnig-Halle"; fi
mkdir -p "$HOME/.local/bin" "$HOME/.config/systemd/user" "$HOME/Desktop"
curl -sL "$SEITE/Pi/kiosk-helfer.py" -o "$HOME/.local/bin/hkh-kiosk-helfer.py"
chmod +x "$HOME/.local/bin/hkh-kiosk-helfer.py"

cat > "$HOME/.config/systemd/user/hkh-kiosk-helfer.service" <<DIENST
[Unit]
Description=HKH Kiosk-Helfer

[Service]
ExecStart=/usr/bin/python3 %h/.local/bin/hkh-kiosk-helfer.py
Restart=always

[Install]
WantedBy=default.target
DIENST

systemctl --user daemon-reload
systemctl --user enable --now hkh-kiosk-helfer.service
# Auch ohne angemeldete Sitzung weiterlaufen lassen
sudo loginctl enable-linger "$USER" 2>/dev/null || true

BROWSER="$(command -v chromium || command -v chromium-browser || echo chromium)"
cat > "$HOME/Desktop/Tablet starten.desktop" <<STARTER
[Desktop Entry]
Type=Application
Name=Tablet starten
Comment=Öffnet die Tablet-Version ($HALLE) wieder im Kiosk-Modus
Exec=$BROWSER --kiosk --noerrdialogs --disable-infobars $TABLET
Icon=chromium
Terminal=false
STARTER
chmod +x "$HOME/Desktop/Tablet starten.desktop"
gio set "$HOME/Desktop/Tablet starten.desktop" metadata::trusted true 2>/dev/null || true

if curl -s -o /dev/null -w "%{http_code}" -X OPTIONS http://127.0.0.1:8099/kiosk-beenden | grep -q 204; then
  echo "Fertig: Der Kiosk-Helfer läuft."
else
  echo "Der Kiosk-Helfer antwortet noch nicht. Bitte den Pi einmal neu starten."
fi
