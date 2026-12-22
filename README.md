<p align="center">
  <img src="screenshots/banner.png" alt="QistLog: every kameti, every installment, in one place" width="100%">
</p>

<p align="center">
  <a href="https://qistlog.vercel.app"><img src="https://img.shields.io/badge/LIVE%20DEMO-OPEN%20APP-0D9488?style=for-the-badge&logo=vercel&logoColor=white" alt="Live demo"></a>
  <img src="https://img.shields.io/badge/BUILT%20WITH-REACT-087EA4?style=for-the-badge&logo=react&logoColor=white" alt="React">
  <img src="https://img.shields.io/badge/BACKEND-NODE%20%2B%20EXPRESS-3C873A?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node and Express">
  <img src="https://img.shields.io/badge/DATABASE-MONGODB%20ATLAS-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB Atlas">
  <img src="https://img.shields.io/badge/NEVER%20MOVES-MONEY-F59E0B?style=for-the-badge" alt="Never moves money">
</p>

<h3 align="center">One clear record for every kameti. ⭐</h3>

<p align="center">
  Track who has paid, who still owes, and who receives the pot this cycle.<br>
  <i>No more notebooks and WhatsApp scrolling.</i>
</p>

---

## 🤔 Why QistLog

A **kameti** (also called a committee or BC) works like this: a group of people each pay a fixed amount every cycle, and each cycle one member, in turn order, receives the whole pot. The organizer usually keeps track in a notebook and a WhatsApp group, and after a few months nobody is sure who paid what.

QistLog keeps one shared record instead. It **never moves any money**. It only records who paid, shows the state of each cycle, and helps the organizer remind people.

> 🧪 A learning project (version 1), built to understand the MERN stack through a real problem. It is honest about what works and what doesn't: see [Honest limits](#-honest-limits). The live demo contains **fake data only**.

## ✨ Features

| | Feature | What it does |
| --- | --- | --- |
| 🆕 | **Committees** | Name, amount per member, weekly or monthly cycle, start date and member count. |
| 👥 | **Members and turns** | Add, edit and remove members. Each has a turn number (the order they receive the pot), and no two share one. |
| 💸 | **Payments, including partial** | Record what someone paid. A partial payment is just another payment, and the dashboard adds them up. |
| 📊 | **Cycle dashboard** | Total pot, how much is collected, each member's status (paid, partial or owes) and who receives the pot. |
| 🗓️ | **Cycle timeline** | Every cycle's start date is worked out from the committee's start date. Future cycles are locked. |
| 💬 | **Messages** | Generate a reminder for one person or a "cycle complete" message, then copy it or open it in WhatsApp. |
| 🗑️ | **Danger zone** | Deleting a committee moves it to a Danger zone, where it can be restored or deleted permanently. |
| 📱 | **Works on a phone** | A responsive dark layout: two columns on a laptop, one on a phone. |
| 🎬 | **Small touches** | Animated pot total and progress bar, and a short celebration when a cycle is fully collected. |

## 📱 Screenshots

<table>
  <tr>
    <td align="center"><img src="screenshots/landing.png" width="300" alt="Landing page"><br><sub><b>Your committees</b></sub></td>
    <td align="center"><img src="screenshots/dashboard-office.png" width="300" alt="Cycle dashboard"><br><sub><b>Cycle dashboard</b></sub></td>
    <td align="center"><img src="screenshots/message-popup.png" width="300" alt="Generate message"><br><sub><b>Generate a message</b></sub></td>
  </tr>
</table>

<table>
  <tr>
    <td align="center"><img src="screenshots/mobile-landing.png" width="230" alt="Landing page on a phone"><br><sub><b>On a phone</b></sub></td>
    <td align="center"><img src="screenshots/mobile-dashboard.png" width="230" alt="Cycle dashboard on a phone"><br><sub><b>The dashboard on a phone</b></sub></td>
  </tr>
</table>

## 🚶 How it works

```
 🆕 Create a committee   →   👥 Add members and turns   →   💸 Record payments each cycle   →   📊 Check the dashboard   →   💬 Remind or announce
```

## 🧠 Under the hood

The server does the thinking, and the screen only shows the result.

```
 React (Vercel)  ──►  Express API (Vercel)  ──►  MongoDB Atlas
   shows the data        checks every rule         stores 3 collections
```

- **Three collections:** `Committee`, `Member` and `Payment`. Totals are never stored. The dashboard works them out from the payments each time, so they can't get out of step.
- **Rules live on the server,** so they hold even if someone calls the API directly:
  - a payment must be above 0 and can't be more than the member still owes for that cycle
  - a payment can't be recorded for a cycle that hasn't started
  - two members can't share a turn, and a committee can't have more members than it was created with
  - a member with payments can't be removed
  - a member's turn can't change once a cycle it affects has started
- **Cycle dates:** one helper works out each cycle's start from the committee's start date (plus one month, or one week, per cycle). The same helper decides which cycles are open.
- **Danger zone:** deleting sets a `deletedAt` date. Nothing is erased until "Delete permanently", which only works on a committee that is already in the Danger zone.
- **Serverless:** the Express app runs on Vercel as a function, so it can't "connect, then listen". It connects to MongoDB when a request arrives and reuses that connection while the function is warm.
- **CORS:** the server only accepts requests from the client's own address.

## 💡 What I learned

- **Check on the server, not just on the screen.** A screen can stop a negative amount, but anyone can send one straight to the API.
- **CORS compares text exactly.** One extra `/` at the end of the allowed address blocked my own site.
- **Vite settings are fixed at build time.** Changing `VITE_API_URL` does nothing until the site is rebuilt.
- **React hooks must always run in the same order.** A hook placed below an early `return` turned my page black.
- **Serverless changes how a server starts.** There is no long-running process, so the database connection has to be handled per request.

## 🚧 Honest limits

- 🔓 **No login.** Anyone with the link can view and change the data, so only use fake data.
- ✏️ **Payments can't be edited or deleted** once recorded.
- 🔒 **Turns lock** once the cycle they affect has started.
- ⏰ **No due dates or "late" status** yet. Cycles only open on their start date.
- 📅 **Month-end dates.** A start date late in the month can shift a day or two in shorter months.
- 🐢 **The server may be slow to answer** after a quiet period, because it wakes up on the first request.
- 📨 **Messages are text you send yourself.** The app doesn't send anything.
- 🧪 **Tested by hand** on a laptop and one Android phone. There are no automated tests yet.

## 🧰 Tech

| Area | What it uses |
| --- | --- |
| Frontend | React (Vite), plain CSS |
| Backend | Node.js, Express |
| Database | MongoDB Atlas, Mongoose |
| Hosting | Vercel (frontend and backend) |

<details>
<summary><b>📁 Project layout</b></summary>

```
client/src/
  App.jsx                 landing page, committee list, Danger zone
  CommitteePage.jsx       one committee: header, dashboard, members
  Dashboard.jsx           pot card, cycle timeline, member rows
  CreateCommitteeModal.jsx  AddMemberModal.jsx  EditMemberModal.jsx
  RecordPaymentModal.jsx    MessageModal.jsx    ConfirmModal.jsx
  Loading.jsx  Logo.jsx  CountUp.jsx  api.js
server/
  index.js                app setup, CORS, database connection
  routes/committee.js     all routes and rules
  models/                 Committee.js  Member.js  Payment.js
```

</details>

<details>
<summary><b>🔌 API routes</b></summary>

All routes start with `/api/committees`.

| Method | Route | What it does |
| --- | --- | --- |
| GET | `/` | List committees |
| POST | `/` | Create a committee |
| GET | `/deleted` | List committees in the Danger zone |
| GET | `/:id` | Get one committee |
| PATCH | `/:id/trash` | Move to the Danger zone |
| PATCH | `/:id/restore` | Restore from the Danger zone |
| DELETE | `/:id` | Delete permanently (only from the Danger zone) |
| GET | `/:id/members` | List members |
| POST | `/:id/members` | Add a member |
| PATCH | `/:id/members/:memberId` | Edit a member |
| DELETE | `/:id/members/:memberId` | Remove a member |
| POST | `/:id/payments` | Record a payment |
| GET | `/:id/dashboard?cycle=N` | Dashboard data for one cycle |
| GET | `/:id/cycles` | Cycle list with start dates and status |

</details>

## 🏃 Run it

You need Node.js and a MongoDB database (a free MongoDB Atlas cluster works).

```bash
git clone https://github.com/AnoodShahwar/QistLog-v1.git
cd QistLog-v1/server
npm install
cd ../client
npm install
```

In the `server` folder, create a file named `.env`:

```
MONGO_URI=your-mongodb-connection-string
PORT=5000
```

Then start the server and the client in two terminals:

```bash
cd server
npm start
```

```bash
cd client
npm run dev
```

Open http://localhost:5173

**Settings for deployment:** the client reads `VITE_API_URL` (the server's address ending in `/api`, with `http://localhost:5000/api` as the fallback). The server needs `MONGO_URI`, and `CLIENT_URL` (the client's address) locks the API to that site.

## 🗺️ Ideas for later

These are ideas, not promises:

- [ ] Edit or delete a payment
- [ ] Due dates and a "late" status
- [ ] Login, with organizer and member roles
- [ ] Receipt uploads
- [ ] Export a cycle's record

---

<p align="center">
  Made with 💛 by <a href="https://github.com/AnoodShahwar">@AnoodShahwar</a><br>
  <i>If QistLog helped you picture your own kameti, drop a ⭐ on the repo!</i>
</p>
