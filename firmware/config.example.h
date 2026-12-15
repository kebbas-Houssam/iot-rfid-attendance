// Copy this file to firmware/rfid_reader/config.h and fill in your values.
// config.h is git-ignored.
#pragma once

#define WIFI_SSID     "YOUR_WIFI_SSID"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"

// Address of the machine running the backend. Do NOT use localhost:
// on the ESP8266, localhost is the board itself.
#define SERVER_URL "http://<SERVER_IP>:3001/auth/authenticatePerson"
