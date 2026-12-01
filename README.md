# FindMyTrip

A Next.js App Router travel discovery and booking platform. The interface follows the supplied Stitch `Editorial Sanctuary` design reference: warm ivory surfaces, forest green, Playfair Display, Plus Jakarta Sans, spacious editorial layouts and fine borders.

## Requirements

- Node.js 20.9 or newer
- Access to the Google Apps Script deployment connected to the existing `TravelData` and `Booking` sheets

## Local setup

```bash
cp .env.example .env.local
```

Set `GOOGLE_APPS_SCRIPT_URL` and `ADMIN_KEY` in `.env.local`. The Apps Script URL is read only by server route handlers; the admin key is never sent to the browser. `ADMIN_KEY` must match the key expected by your Apps Script deployment.

```bash
npm install
npm run dev
```

Open http://localhost:3000. Production build and start:

```bash
npm run build
npm run start
```

Deploy to a Node.js compatible Next.js platform. Configure both environment variables as server environment variables and redeploy after changing them.

## Routes

- `/` editorial discovery homepage
- `/explore` searchable, filterable active journeys
- `/trip/[tripId]` package details
- `/book/[tripId]` booking request form
- `/confirmation/[bookingId]` returned booking status/reference
- `/contact` contact details and inquiry form
- `/admin` protected travel desk
- `/api/trips?action=getTrips`, `/api/trips?action=getTrip&tripId=TR001`
- `/api/bookings?action=getBookings`, `/api/bookings?action=getBooking&bookingId=BK001`
- `/api/health?action=ping`

The API routes proxy requests to Apps Script. Trip listings use a short revalidation cache. Booking and admin requests are uncached. Data is never replaced with sample packages if the service is unavailable.

## Apps Script contract

The proxy passes action names and field names as provided. Booking creation requires `CustomerName`, `Email`, `Phone`, `TripID`, `TravelDate`, `NumberOfTravellers`, `BudgetPerPersonINR`, and `SpecialRequests`. Admin POST requests include `adminKey` only on the server-to-server call. Configure Apps Script to accept that parameter (or adjust its expected admin field name in `src/app/api/[...path]/route.ts`). Successful operations must return a JSON object with `success: true`; the booking API should include the created booking and `BookingID`.
# zefer3-
