# The Knowledge Library

A responsive Next.js digital learning platform with 24 subject collections and 24 complete sample article entries.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Translation setup

Configure one or both server-only variables:

```env
LIBRETRANSLATE_URL=https://libretranslate.com/translate
LIBRETRANSLATE_API_KEY=your_optional_api_key
```

For a private LibreTranslate deployment:

```env
LIBRETRANSLATE_URL=https://translate.example.com/translate
LIBRETRANSLATE_API_KEY=server_only_secret
```

Never add translation secrets to `NEXT_PUBLIC_*` variables or browser code.

## Deploy

Import the repository into Vercel. Vercel detects Next.js automatically. Add the translation environment variables under Project Settings → Environment Variables, then redeploy.
