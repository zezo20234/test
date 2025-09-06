const functions = require('firebase-functions');
const admin = require('firebase-admin');
const webpush = require('web-push');

admin.initializeApp();

// Set these via `firebase functions:config:set webpush.vapid_public="..." webpush.vapid_private="..." webpush.subject="mailto:you@domain.com"`
const VAPID_PUBLIC = functions.config().webpush && functions.config().webpush.vapid_public;
const VAPID_PRIVATE = functions.config().webpush && functions.config().webpush.vapid_private;
const VAPID_SUBJECT = (functions.config().webpush && functions.config().webpush.subject) || 'mailto:admin@domain.com';

if (VAPID_PUBLIC && VAPID_PRIVATE) {
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC, VAPID_PRIVATE);
} else {
  console.warn('VAPID keys are not set in functions config.');
}

async function sendPush(subscription, payloadObj) {
  try {
    const payload = JSON.stringify(payloadObj);
    await webpush.sendNotification(subscription, payload);
    return { ok: true };
  } catch (err) {
    console.error('Error sending push:', err);
    if (err && (err.statusCode === 410 || err.statusCode === 404)) {
      return { ok: false, remove: true };
    }
    return { ok: false };
  }
}

exports.onMessageCreated = functions.database.ref('/messages/{msgId}')
  .onCreate(async (snap, context) => {
    const msg = snap.val();
    if (!msg) return null;

    const title = msg.title || `Message from ${msg.name || 'someone'}`;
    const body = msg.message || '';
    const url = msg.url || '/';
    const icon = msg.icon || '/LABUBU3.jpg';
    const payload = { title, body, url, icon, tag: `msg-${context.params.msgId}` };

    const db = admin.database();
    let recipients = [];
    if (msg.to) {
      recipients = [msg.to];
    } else {
      const usersSnap = await db.ref('users').once('value');
      const users = usersSnap.val() || {};
      recipients = Object.keys(users).filter(u => u !== (msg.name || ''));
    }

    const results = [];
    for (const username of recipients) {
      try {
        const subSnap = await db.ref(`users/${username}/subscription`).once('value');
        const subscription = subSnap.val();
        if (!subscription) continue;
        const res = await sendPush(subscription, payload);
        results.push({ username, res });
        if (res.remove) {
          await db.ref(`users/${username}/subscription`).remove();
        }
      } catch (err) {
        console.error('Error sending to', username, err);
      }
    }
    return { sentTo: results.length };
  });
