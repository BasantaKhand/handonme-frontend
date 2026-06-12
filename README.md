# HandOnMe Frontend

Web client for HandOnMe — a local book exchange marketplace for Nepal.

## Tech Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS for styling
- Zustand for state management
- React Hook Form + Zod for forms and validation
- Axios for API calls
- Socket.io client for real-time chat
- lucide-react icons, date-fns, react-hot-toast

## Setup

1. Clone the repo
2. Run `npm install`
3. Create `.env.local` (see `.env.example`)
4. Run `npm run dev` and open http://localhost:3000

## Environment Variables

| Variable                 | Description                       |
| ------------------------ | --------------------------------- |
| `NEXT_PUBLIC_API_URL`    | Base URL of the backend REST API  |
| `NEXT_PUBLIC_SOCKET_URL` | Base URL of the Socket.io server  |

## Project Structure

```
app/          Routes (landing, auth, search, book, list, dashboard, chat)
components/    UI, layout, book, and chat components
lib/           Axios client, helpers, and Zod schemas
store/         Zustand stores (auth, chat)
types/         Shared TypeScript types
```
