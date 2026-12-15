# Firmware (ESP8266)

[`rfid_reader/rfid_reader.ino`](rfid_reader/rfid_reader.ino) reads a card on the RC522, sends its UID to the backend and shows the reply on a 16x2 I2C LCD. It plays a melody on the buzzer when access is granted.

> **Note:** the sketch here is an **excerpt** containing `loop()` only. The includes, the object and pin definitions (`mfrc522`, `lcd`, `buzzer`), the melody table and `setup()` are not in this repository yet, so the sketch does not compile as-is.

## What `loop()` does

1. Waits for a card (`PICC_IsNewCardPresent` / `PICC_ReadCardSerial`).
2. Builds the UID as lowercase, zero-padded hex bytes separated by spaces, for example `04 a3 1b 2c`.
3. Sends `POST SERVER_URL` with `{"rfId": "<UID>"}` (ArduinoJson).
4. Reads `message` from the JSON reply:
   - anything other than `Unauthorized`: plays the melody on the buzzer;
   - always: shows the message on the LCD, scrolling it if it is longer than 16 characters.
5. After 2 s, shows `RFID Card Reader / Scan a card...` again. Waits 3 s before the next scan.
6. If the request fails, prints `ERROR POST REQUEST` on the serial monitor.

## Libraries

These are the libraries whose APIs the code uses:

- ESP8266 Arduino core: `ESP8266WiFi`, `ESP8266HTTPClient` (`WiFiClient`, `HTTPClient`)
- `MFRC522`
- `ArduinoJson` v6 (`StaticJsonDocument`)
- `LiquidCrystal_I2C` (`lcd.init()`, `lcd.backlight()`)

## Wiring

<p align="center"><img src="../docs/images/wiring.png" alt="Wiring diagram" width="560"></p>

The excerpt does not define the pins, so the table only lists the ESP8266's fixed hardware pins plus the ones you choose in `setup()`.

| Module | Module pin | ESP8266 (Wemos D1 mini) | Notes |
|---|---|---|---|
| RC522 | SCK | D5 (GPIO14) | Hardware SPI |
| RC522 | MISO | D6 (GPIO12) | Hardware SPI |
| RC522 | MOSI | D7 (GPIO13) | Hardware SPI |
| RC522 | SDA (SS) | as defined in `setup()` | Not in the excerpt |
| RC522 | RST | as defined in `setup()` | Not in the excerpt |
| RC522 | 3.3V / GND | 3V3 / GND | 3.3 V only |
| LCD 16x2 (I2C) | SDA | D2 (GPIO4) | Default `Wire` pin |
| LCD 16x2 (I2C) | SCL | D1 (GPIO5) | Default `Wire` pin |
| LCD 16x2 (I2C) | VCC / GND | 5V (VIN) / GND | |
| Buzzer | + | `buzzer` pin defined in `setup()` | Not in the excerpt |
| Buzzer | − | GND | |

## Configuration

```bash
cp firmware/config.example.h firmware/rfid_reader/config.h
```

Set `WIFI_SSID`, `WIFI_PASSWORD` and `SERVER_URL`. `SERVER_URL` must use the IP address of the machine running the backend, for example `http://<SERVER_IP>:3001/auth/authenticatePerson`. Don't use `localhost`: on the ESP8266, `localhost` is the board itself. `config.h` is git-ignored.
