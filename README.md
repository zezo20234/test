CHALLENGE - Push Notification Ready files
========================================

Files included:
- index.html         (your original HTML with an 'Enable notifications' button + client subscription script)
- sw.js              (service worker to show notifications)
- manifest.json      (PWA manifest)
- functions_index.js (Firebase Cloud Function example to send pushes when /messages is written)
- functions_package.json (package.json contents for the functions folder)

Steps to use:
1. Place index.html, sw.js, manifest.json and your assets (LABUBU3.jpg, EGP.png, POINTS.png, etc.) in your GitHub Pages repo root.
2. Generate VAPID keys locally:
   - npm install -g web-push
   - npx web-push generate-vapid-keys --json
   Copy the publicKey and privateKey.
3. Replace the placeholder <PASTE_YOUR_VAPID_PUBLIC_KEY_HERE> in index.html with your publicKey.
4. Deploy a server to send pushes:
   Option A (recommended): Use Firebase Cloud Functions.
     - Create a Firebase project and initialize functions.
     - Copy functions_index.js -> functions/index.js and functions_package.json -> functions/package.json
     - Set functions config:
       firebase functions:config:set webpush.vapid_public="YOUR_PUBLIC_KEY" webpush.vapid_private="YOUR_PRIVATE_KEY" webpush.subject="mailto:you@domain.com"
     - Deploy: firebase deploy --only functions
   Option B: Use any server (Vercel, Netlify, VPS) running node and web-push using the example in functions_index.js.
5. Serve your site over HTTPS (GitHub Pages is HTTPS). On iOS: Add to Home Screen and open from Home Screen for push to work.
6. Login to your app, click "Enable notifications" (user gesture) to subscribe. The subscription will be saved in Firebase under users/<username>/subscription.
7. When you push a message into /messages in the Realtime DB, the Cloud Function will send web push notifications to recipients.

Notes:
- Do NOT commit your VAPID private key to GitHub. Only public key goes to client.
- Test on real devices (iPhone/iPad) for iOS behavior.
