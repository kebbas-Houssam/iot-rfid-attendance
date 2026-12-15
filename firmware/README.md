# Firmware (ESP8266 / Wemos D1 mini)

[`rfid_reader/rfid_reader.ino`](rfid_reader/rfid_reader.ino) reads a card on the RC522, sends its UID to the backend and shows the reply on a 16x2 I2C LCD. It plays a melody on the buzzer when access is granted.

`setup()` connects to Wi-Fi, starts the RC522 and the LCD, then shows the idle screen. `loop()` handles each card scan.

> **Note:** `loop()` is the original project code. The includes, pin definitions, melody and `setup()` were rewritten later, with the pins taken from the wiring diagram. Check the pins against your own board.

## What `loop()` does

1. Waits for a card (`PICC_IsNewCardPresent` / `PICC_ReadCardSerial`).
2. Builds the UID as lowercase, zero-padded hex bytes separated by spaces, for example `04 a3 1b 2c`.
3. Sends `POST SERVER_URL` with `{"rfId": "<UID>"}` (ArduinoJson).
4. Reads `message` from the JSON reply:
   - anything other than `Unauthorized`: plays the melody on the buzzer;
   - always: shows the message on the LCD, scrolling it if it is longer than 16 characters.
5. After 2 s, shows `RFID Card Reader / Scan a card...` again. Waits 3 s before the next scan.
6. If the request fails, prints `ERROR POST REQUEST` on the serial monitor.

## Board and libraries

In the Arduino IDE, install the **esp8266** board package and select **LOLIN(WEMOS) D1 R2 & mini**. Install these libraries with the Library Manager:

- ESP8266 Arduino core (bundled with the board package): `ESP8266WiFi`, `ESP8266HTTPClient`
- `MFRC522` (by GithubCommunity)
- `ArduinoJson` (by Benoit Blanchon). v6 is recommended; v7 also compiles but warns that `StaticJsonDocument` is deprecated
- `LiquidCrystal I2C` (by Frank de Brabander). The LCD address is set to `0x27`; change it to `0x3F` if your display stays blank.

## Wiring

<p align="center"><img src="../docs/images/wiring.png" alt="Wiring diagram" width="560"></p>

These pins are defined at the top of the sketch:

| Module | Module pin | ESP8266 (Wemos D1 mini) | Notes |
|---|---|---|---|
| RC522 | SCK | D5 (GPIO14) | Hardware SPI |
| RC522 | MISO | D6 (GPIO12) | Hardware SPI |
| RC522 | MOSI | D7 (GPIO13) | Hardware SPI |
| RC522 | SDA (SS) | D8 (GPIO15) | `SS_PIN` |
| RC522 | RST | D3 (GPIO0) | `RST_PIN` |
| RC522 | 3.3V / GND | 3V3 / GND | 3.3 V only. IRQ is not connected |
| LCD 16x2 (I2C) | SDA | D2 (GPIO4) | Default I2C pin |
| LCD 16x2 (I2C) | SCL | D1 (GPIO5) | Default I2C pin |
| LCD 16x2 (I2C) | VCC / GND | 5V (VIN) / GND | |
| Buzzer | + | D0 (GPIO16) | `buzzer` |
| Buzzer | − | GND | |

## Configuration

```bash
cp firmware/config.example.h firmware/rfid_reader/config.h
```

Set `WIFI_SSID`, `WIFI_PASSWORD` and `SERVER_URL`. `SERVER_URL` must use the IP address of the machine running the backend, for example `http://<SERVER_IP>:3001/auth/authenticatePerson`. Don't use `localhost`: on the ESP8266, `localhost` is the board itself. `config.h` is git-ignored.
