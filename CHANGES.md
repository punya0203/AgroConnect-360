# What changed (login / roles / dashboards)

## Security fixes
- **Switch Role removed.** It let anyone change their role (even to Admin) with no password,
  because `PUT /api/profile/complete` accepted any role. Now:
  - a role is fixed once set; `admin` can never be self-assigned (backend returns 403)
  - "Switch Role" is now **Switch Account** = sign out, then sign in with that account's password
- **Login page has 3 tabs (Farmer / Buyer / Admin).** The account must really have that role,
  otherwise: "This account is registered as X. Please choose the X tab."
- **ProtectedRoute checks the token with the server** (`/api/auth/me`) and uses the real role from the
  database, so editing localStorage no longer opens another portal.
- `/select-role` is only for legacy accounts with no role, and no longer offers Admin.

## "No data with another email"
Cause: demo data only exists for the 3 seeded accounts. Any new account is correctly empty.
- Empty Farmer / Buyer dashboards now show **Load sample data** (`POST /api/profile/sample-data`);
  rows are flagged `isSample` and can be removed (`DELETE /api/profile/sample-data`).
- Run `cd backend && node seed_demo_data.js` once so the marketplace has crops for every buyer.

## Cleaner project
- Farmer dashboard: removed market-prices, low-stock/profile, quick-actions and summary/tips blocks.
- Buyer dashboard: removed quick-actions/tips and featured-products blocks.
- Deleted unused Seller frontend (not routed in App.jsx).

## Demo logins (after seed_demo_data.js)
Farmer demofarm@agroconnect.com / Farmer@123 · Buyer buyer@agroconnect.com / Buyer@123 · Admin admin@agroconnect.com / Admin@123


## Update: direct login, no landing page
- Removed the landing/home page. `/` now goes straight to **Sign In** (or to your dashboard if already signed in).
- The three demo logins are now **created/reset automatically when the backend starts** (dev mode),
  so you no longer need to run the seed script just to log in. (Run `node seed_demo_data.js` only if you also want the big demo dataset.)
- Login now shows a clear message if the backend can't be reached, and the backend prints a warning if
  `JWT_SECRET` or `MONGO_URI` is missing from `backend/.env`.
- Set `SEED_DEMO_ACCOUNTS=false` in `.env` to turn the auto demo accounts off (they are off in production by default).


## Update: farmer approval, admin, images, data
- **Farmer approval:** a new farmer registers as *pending*. They can sign in but **cannot add, edit or delete crops**
  (backend returns 403, Add/Edit Crop pages show "Waiting for admin approval", a banner shows on every farmer page),
  and their crops are hidden from buyers until the admin approves.
- **Admin → Users:** new "Pending approval" tab + banner with **Approve / Reject** buttons (reject takes an optional reason).
  Every decision is written to the audit log. Admin accounts can't be suspended from this list.
- **Admin login:** the Admin tab has no "Register" link (only one admin exists; admin registration was already blocked).
- **Analytics tab removed** from the admin menu (page and route deleted).
- **Crop images:** every crop now always shows a picture. A farmer-uploaded photo is used if present; otherwise the bundled
  picture in `frontend/public/crops/<crop>.jpg` (33 images). To use real photos, replace those files with your own (same names).
- **Farmer data:** on first backend start the demo farmer / buyer / admin are filled with crops, orders, input orders,
  notifications, subscriptions and disputes (set `SEED_DEMO_DATA=false` to skip). One demo farmer, *Meena Kumari*, is left **pending** so you can try the approval flow.
