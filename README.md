# IoT RFID Attendance System

<p align="center"><img src="docs/images/device.jpg" alt="RFID attendance device" width="320"></p>

An attendance system built on an ESP8266 and an RC522 RFID reader. A person taps their card on the reader. The ESP8266 sends the card UID over Wi-Fi to a Node.js API, which records the check-in or check-out in a MySQL database. The device shows the result on an LCD and plays a sound on a buzzer. A web dashboard updates in real time through Pusher events.

## Problem

Taking attendance by hand is slow and easy to get wrong, and it gives no live view of who is present. This system records every check-in and check-out automatically from a card tap. It keeps a full history of attendance sessions and flags unknown cards right away so an admin can register them.

## Architecture

```mermaid
flowchart LR
    Card[RFID card] --> RC522[RC522 reader]
    RC522 -->|SPI| ESP[ESP8266]
    ESP -->|Wi-Fi: HTTP POST /auth/authenticatePerson| API[Node.js / Express API]
    API -->|Prisma| DB[(MySQL)]
    API -->|Pusher events| Dash[Dashboard]
    API -->|JSON message| ESP
    ESP --> LCD[LCD display]
    ESP --> Buzzer[Buzzer]
```

1. The RC522 reads the card UID and passes it to the ESP8266.
2. The ESP8266 sends `POST /auth/authenticatePerson` with `{"rfId": "<UID>"}`.
3. The API looks up the card:
   - **Known card, no open session:** it opens a session (check-in) and replies `Welcome <firstName>`.
   - **Known card, open session:** it closes the session (check-out) and replies `Thank You For Attending <firstName>`.
   - **Unknown card:** it saves a notification and replies `Unauthorized`.
4. The API sends a Pusher event (`sessionsUpdate` or `newMember`) so the dashboard refreshes live.
5. The ESP8266 shows the `message` on the LCD and sounds the buzzer.

## Hardware and wiring

<p align="center"><img src="docs/images/wiring.png" alt="Wiring diagram" width="560"></p>

See [firmware/README.md](firmware/README.md) for the pin table, the libraries and the wiring notes.

> The sketch in this repository is an excerpt (`loop()` only). `setup()`, the includes and the pin definitions are not included yet.

## API contract

Base URL: `http://<SERVER_IP>:3001`

### Device endpoint

`POST /auth/authenticatePerson`

Request:

```json
{ "rfId": "04 a3 1b 2c" }
```

The firmware sends the UID as lowercase, zero-padded hex bytes separated by spaces. Cards registered through `/admin/addPerson` must use the same format.

Responses:

| Status | Body | Meaning |
|---|---|---|
| 200 | `{"message": "Welcome <firstName>"}` | Check-in: a new session was opened |
| 200 | `{"message": "Thank You For Attending <firstName>"}` | Check-out: the open session was closed |
| 401 | `{"message": "Unauthorized"}` | Unknown card: a notification was saved |
| 500 | `{"error": "Failed to authenticate person"}` | Server error |

### Admin endpoints (used by the dashboard)

| Method | Path | Description |
|---|---|---|
| POST | `/admin/addPerson` | Add a person: `{firstName, lastName, rfId, role}` |
| PUT | `/admin/editPerson/:id` | Update a person: `{firstName, lastName, rfId, role, authorized}` |
| DELETE | `/admin/deletePerson/:id` | Delete a person |
| GET | `/admin/getAll?pageSize=&currentPage=` | List people with their total attended minutes |
| GET | `/admin/person/:id` | Get one person |
| GET | `/admin/getSessions?pageSize=&currentPage=` | List attendance sessions |
| GET | `/admin/getStatistics` | Dashboard statistics |
| GET | `/admin/getNotifications?pageSize=&currentPage=` | List scans of unknown cards |
| GET | `/admin/getNotificationsNum` | Count of unread notifications |
| POST | `/admin/zeroNotifs` | Reset the unread notification count |
| GET | `/config/getTime` | Server and database time (for debugging) |

### Real-time events (Pusher)

| Channel / event | Sent when | Payload |
|---|---|---|
| `sessionsUpdate` | A session is opened or closed | `{ session }` |
| `newMember` | An unknown card is scanned | `{ notification }` |

## Dashboard

The dashboard is **not included in this repository; the API and Pusher events in this repo drive it**. It shows live attendance through the Pusher events and offers people management (add, edit, delete), the session history, statistics and notifications for unknown cards.

## How to run

### 1. Backend

Requirements: Node.js 18 or later and a MySQL database.

```bash
cd backend
cp .env.example .env      # then fill in DATABASE_URL, PORT=3001, JWT_SECRET and the Pusher keys
npm install               # also runs `prisma generate`
npx prisma db push        # creates the tables from prisma/schema.prisma
node index.js             # starts the API on PORT
```

The API must be reachable from the ESP8266. Run it on a machine on the same network, or on a public server, and open port 3001 in the firewall.

### 2. Firmware (ESP8266)

1. Install the Arduino IDE, the **ESP8266** board package and the libraries the sketch uses (for example **MFRC522**).
2. Copy `firmware/config.example.h` to `firmware/rfid_reader/config.h` and fill in your Wi-Fi SSID and password and the server address.
3. **Set the server's IP address** (for example `http://<SERVER_IP>:3001`), **not `localhost`**. On the ESP8266, `localhost` means the board itself.
4. Add your `setup()` and definitions (see the note above), select your ESP8266 board and its port, then upload the sketch.

`config.h` is listed in `.gitignore`, so your credentials stay out of git.

## Tech stack

- **Hardware:** ESP8266 (Wemos D1 mini), RC522 RFID reader, LCD, buzzer
- **Firmware:** Arduino (C++)
- **Backend:** Node.js, Express, Prisma ORM, MySQL
- **Real-time:** Pusher
- **Deployment config:** Vercel (`backend/vercel.json`)

## Author

**Mohammed Houssameddine Kebbas**, ESI Sidi Bel Abbès

## License

[MIT](LICENSE)
