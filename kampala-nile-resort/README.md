# Kampala Nile Resort website demo

## Run locally
Extract the ZIP and open `index.html` in a browser. For best results, use a local static server (for example VS Code Live Server).

## Booking features
- Homepage search stores destination, dates, room count and guest counts in `localStorage` (`moonSearch`).
- The booking page checks a configurable local demo inventory in `js/booking-data.js` against saved booking requests for overlapping dates.
- Guests can select a room and rate, enter details, review the estimate and save a local booking request.
- One shared profile modal opens from the person icon across the site. Guests can create an account, sign in/out, edit their profile, upload a profile photo and review their booking history.
- Prestige Club opens as a separate modal and is not used as a guest login/account page.
- The homepage shows a centred branded splash screen on the first visit in a browser tab.
- Internal page navigation and form submissions show loading/processing feedback.
- Admin Demo reads the same local booking records and displays request details.

## Important limitations
This is a browser-only demonstration. Inventory is not live hotel inventory and localStorage is not shared across browsers, devices or visitors. Booking requests are not confirmed reservations. Authentication is a local browser demo (passwords are hashed where Web Crypto is available); it is not production-grade secure authentication. There is no payment processing, email delivery or server-side database. Do not use it to accept real reservations or sensitive personal information until a secure backend and operational integrations are added.

## Demo inventory
Edit the `INVENTORY` object in `js/booking-data.js` to change the local demonstration room counts.


## Administration and session demo (December 2026)

- Open `admin.htm` directly (or use `http://localhost/.../admin.htm` through VS Code Live Server) for the independent admin workspace.
- Demo admin ID: `admin`; demo access code: `MOON2026`. This is only a browser-side demonstration gate, not secure production authentication.
- The admin workspace reads and updates the same `localStorage` keys as the public site: `moonBookings`, `moonAccounts`, `moonFeedback`, `moonMessages`, and `moonRoomInventory`.
- The guest session timer warns after 9 minutes of inactivity and expires the signed-in guest session after 10 minutes. Guest account records and booking records remain saved when the guest session expires.
- The logo column has a fixed width across the standard public pages to prevent the KAMPALA NILE wordmark from collapsing.
- For admin changes to appear on the public site, open both pages on the same browser, same origin and same port. Browser localStorage is not shared across different origins or devices.


## Website content editor
- In `admin.htm`, open the **Upload** menu and select a public page.
- The editor loads that page's headings, paragraphs, image URLs and image descriptions (alt text).
- Save changes to the shared `moonPageContent` localStorage record. Public pages read those overrides on load.
- Use the same browser, hostname and port for the admin and public site. Refresh an already-open public page after saving.
- This remains a localStorage demonstration; changes are not uploaded to a server and will not reach other visitors or devices. A production CMS needs server-side storage, authentication and media hosting.

## Guest chat and live analytics demo

- The floating guest-support chat is displayed on guest information pages only. It is intentionally omitted from the homepage, guest account/sign-up page, booking flow, and admin pages.
- Guest messages and admin replies are stored in the `moonLiveChats` localStorage key. The admin dashboard polls for new conversations and replies; the guest chat refreshes replies while open.
- Page visits are recorded in `moonAnalytics` for the local seven-day trend.
- For the demo, open the public site and `admin.htm` from the same Live Server origin (same hostname and port). For example, `http://127.0.0.1:5500/` and `http://127.0.0.1:5500/admin.htm`.
- This is a same-browser prototype only. localStorage does not deliver messages between different guests' devices or browsers. A production deployment needs a shared server/database and authenticated staff access for real-time customer support.
