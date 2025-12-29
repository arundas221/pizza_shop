This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Tech Stack

- **Next.js 16** - React framework
- **Strapi** - Open-source headless CMS for backend
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling

## Prerequisites

1. **Strapi Backend** - You need a running Strapi instance. If you don't have one:
   - Install Strapi: `npx create-strapi-app@latest my-strapi-app`
   - Or use an existing Strapi instance
   - Make sure the Strapi server is running (default: http://localhost:1337)

2. **Environment Variables** - Create a `.env.local` file in the root directory:
   ```env
   STRAPI_URL=http://localhost:1337
   STRAPI_API_TOKEN=your_api_token_here  # Optional, for protected routes
   ```

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Set up your environment variables (see above)

3. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) with your browser to see the result.

## Strapi Setup

📖 **For complete Strapi setup instructions, see [STRAPI_SETUP.md](./STRAPI_SETUP.md)**

📋 **For user management guide, see [STRAPI_USER_GUIDE.md](./STRAPI_USER_GUIDE.md)**

🗂️ **For creating content types (tables), see [STRAPI_CONTENT_TYPES.md](./STRAPI_CONTENT_TYPES.md)**

### Quick Setup Steps:

1. **Install Strapi:**
   ```bash
   npx create-strapi-app@latest pizza-shop-api --quickstart
   ```

2. **Create Admin Account:**
   - Strapi will open at `http://localhost:1337/admin`
   - Register your admin account

3. **Configure Permissions:**
   - Settings → Users & Permissions → Roles → Public
   - Enable: `auth/local` (login) and `auth/local/register` (signup)

4. **Create API Token (Optional):**
   - Settings → API Tokens → Create new token
   - Copy token to `.env.local` as `STRAPI_API_TOKEN`

5. **Configure Environment:**
   - Create `.env.local` with:
     ```env
     STRAPI_URL=http://localhost:1337
     STRAPI_API_TOKEN=your_token_here
     ```

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
