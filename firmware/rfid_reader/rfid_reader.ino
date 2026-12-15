// RFID attendance reader: ESP8266 + RC522 + I2C LCD + buzzer
//
// EXCERPT: this file contains the main loop() only. The includes, object and
// pin definitions (mfrc522, lcd, buzzer), the melody table and setup()
// (Wi-Fi connection, SPI/RC522 and LCD initialisation) are not included yet.
//
// The server URL comes from config.h (copy ../config.example.h to config.h).
#include "config.h"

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
