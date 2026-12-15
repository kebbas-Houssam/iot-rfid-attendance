// RFID attendance reader: ESP8266 (Wemos D1 mini) + RC522 + 16x2 I2C LCD + buzzer
//
// Reads a card UID, sends it to the backend (POST /auth/authenticatePerson),
// shows the reply on the LCD and plays a melody when access is granted.
//
// Configuration: copy ../config.example.h to config.h (same folder as this
// sketch) and set WIFI_SSID, WIFI_PASSWORD and SERVER_URL.

#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClient.h>
#include <SPI.h>
#include <MFRC522.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <ArduinoJson.h>

#include "config.h"

// ---------------------------------------------------------------------------
// Pins (see firmware/README.md and docs/images/wiring.png)
// RC522 uses hardware SPI: SCK = D5, MISO = D6, MOSI = D7.
// LCD uses the default I2C pins: SDA = D2, SCL = D1.
// ---------------------------------------------------------------------------
#define SS_PIN  D8   // RC522 SDA (SS)
#define RST_PIN D3   // RC522 RST
const int buzzer = D0;

MFRC522 mfrc522(SS_PIN, RST_PIN);
LiquidCrystal_I2C lcd(0x27, 16, 2);   // I2C address 0x27 (use 0x3F for some modules)

// ---------------------------------------------------------------------------
// Access-granted melody: {note, duration} pairs. loop() plays every note at
// 1 kHz and uses only the durations (4 = quarter note, 8 = eighth note...).
// ---------------------------------------------------------------------------
int tempo = 180;
int melody[] = {
  0, 8,
  0, 8,
  0, 4,
};
int notes = sizeof(melody) / sizeof(melody[0]) / 2;
int wholenote = (60000 * 4) / tempo;
int divider = 0, noteDuration = 0;

void showIdleScreen() {
  lcd.clear();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("RFID Card Reader");
  lcd.setCursor(0, 1);
  lcd.print("Scan a card...");
}

void setup() {
  Serial.begin(115200);
  pinMode(buzzer, OUTPUT);

  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("Connecting WiFi");

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println();
  Serial.print("Connected, IP: ");
  Serial.println(WiFi.localIP());

  SPI.begin();
  mfrc522.PCD_Init();
  Serial.println("Approximate your card to the reader...");

  showIdleScreen();
}

void loop() {
  // Look for new cards
  if (mfrc522.PICC_IsNewCardPresent() && mfrc522.PICC_ReadCardSerial()) {
    // Show UID on serial monitor
    Serial.print("UID tag :");
    String content = "";
    byte letter;
    for (byte i = 0; i < mfrc522.uid.size; i++) {
      Serial.print(mfrc522.uid.uidByte[i] < 0x10 ? " 0" : " ");
      Serial.print(mfrc522.uid.uidByte[i], HEX);
      content.concat(String(mfrc522.uid.uidByte[i] < 0x10 ? " 0" : " "));
      content.concat(String(mfrc522.uid.uidByte[i], HEX));
    }

    WiFiClient client;
    HTTPClient http;
    http.begin(client, SERVER_URL);
    http.addHeader("Content-Type", "application/json");
    StaticJsonDocument<200> doc;
    doc["rfId"] = content.substring(1);
    String requestBody;
    serializeJson(doc, requestBody);
    Serial.print(requestBody);
    int httpCode = http.POST(requestBody);

    if (httpCode > 0) {
      String response = http.getString();
      deserializeJson(doc, response);
      const char* messageRequest = doc["message"];
      Serial.println(messageRequest);
      String message = String(messageRequest);

      if (message != "Unauthorized") {
        for (int thisNote = 0; thisNote < notes * 2; thisNote = thisNote + 2) {
          divider = melody[thisNote + 1];
          noteDuration = (wholenote) / divider;
          tone(buzzer, 1000, noteDuration * 0.9);
          delay(noteDuration);
          noTone(buzzer);
        }
      }

      lcd.init(); // Initialize LCD
      int messageLength = message.length();
      if (messageLength < 16) {
        lcd.print(message);
      } else {
        for (int i = 0; i <= messageLength - 16; i++) { // Scroll until the end of the message
          lcd.clear(); // Clear the display
          lcd.setCursor(0, 0); // Set the cursor to the beginning of the first line
          lcd.print(message.substring(i, i + 16)); // Print a substring of the message
          delay(300); // Adjust the delay to control the scrolling speed
        }
      }
      delay(2000);
      lcd.backlight();
      lcd.setCursor(0, 0);
      lcd.print("RFID Card Reader");
      lcd.setCursor(0, 1);
      lcd.print("Scan a card...");
    } else {

      Serial.println("hey");
      Serial.println("ERROR POST REQUEST");
    }
    http.end();
    delay(3000);
  }
}
