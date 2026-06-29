# LifeStream - Blood Donation & Matching Portal

LifeStream is a modern, responsive web application built to connect blood donors directly with recipients in urgent need. The portal features role-based access, a secure system dashboard, and integrated funding support.

## 🔗 Project Links & Repositories

- **Live Deployment:** [https://b-13-a10-client.vercel.app/](https://b-13-a10-client.vercel.app/)
- **Frontend Repository:** [https://github.com/realAbidHasnine/b-13-a10-client](https://github.com/realAbidHasnine/b-13-a10-client)
- **Backend/Server Repository:** [https://github.com/realAbidHasnine/b-13-a10-server](https://github.com/realAbidHasnine/b-13-a10-server)

## 🔑 Admin Credentials (for Testing)

- **Email:** `admin@gmail.com`
- **Password:** `12345678`

---

## 🛠️ How It Works

### 👥 Role-Based Access Control (RBAC)
LifeStream implements three distinct user roles:
1. **Donor (Default):**
   - Can create urgent blood donation requests.
   - Can view and manage their own donation requests.
   - Can update their donor profile (blood group, district, upazila).
2. **Volunteer:**
   - Can view all active donation requests to help coordinate matching.
   - Has access to the volunteer/admin portal dashboard home.
3. **Admin:**
   - Full system administration.
   - Can view and update roles or status (e.g., active/blocked) for all users in the system.
   - Can monitor all blood donation requests.

### 🩸 Core Workflow
1. **Donor Registration & Sign-in:** Users sign up with details including email, location (District/Upazila), and blood group. Social login (Google) is also fully integrated.
2. **Donation Requests:**
   - Donors fill out a form specifying blood group, hospital details, address, and the reason for urgency.
   - Requests are posted on the public board where visitors and volunteers can see them.
3. **Smart Search & Matching:** Recipients can search for active donors by blood group, district, and upazila to connect instantly.
4. **Funding & Stripe Integration:** Fully supports online donations to fund the platform's running costs using Stripe integration.

---

## 💻 Tech Stack
- **Framework:** Next.js (App Router)
- **Styling:** CSS + TailwindCSS / daisyUI
- **Authentication:** Better Auth (with MongoDB adapter & JWT)
- **Database:** MongoDB Atlas
- **Payments:** Stripe

---

## 🚀 Getting Started

### Prerequisites
- Node.js installed locally.
- A running instance of the backend server.

### Local Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/realAbidHasnine/b-13-a10-client.git
   cd b-13-a10-client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables (`.env` file):
   ```env
   BETTER_AUTH_SECRET=Ee6z3P6rK97yFfKnr60PFf0gnDKg7tHy
   BETTER_AUTH_URL=http://localhost:3000
   NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000
   NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_key
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_pub_key
   STRIPE_SECRET_KEY=your_stripe_secret_key
   NEXT_PUBLIC_API_URL=http://localhost:5000
   MONGODB_URI=your_mongodb_connection_string
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
