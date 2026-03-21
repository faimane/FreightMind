import { db } from '@db';
import { users } from '@shared/schema';
import { eq, and, isNull, lt, gte, lte } from 'drizzle-orm';
import { sendTransactional } from '../services/postmark-email';

const APP_URL = process.env.APP_URL || 'https://freightmind.co';
const FROM = 'FreightMind <support@freightmind.co>';

function formatDate(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

async function send5DayReminders() {
  const now = new Date();
  const in4Days = new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000);
  const in5Days = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);

  const expiringSoon = await db.query.users.findMany({
    where: and(
      eq(users.subscriptionStatus, 'trial'),
      isNull(users.reminderSent5d),
      gte(users.trialEndsAt, in4Days),
      lte(users.trialEndsAt, in5Days)
    ),
    columns: { id: true, email: true, fullName: true, trialEndsAt: true },
  });

  for (const user of expiringSoon) {
    try {
      const expiryDate = user.trialEndsAt ? formatDate(new Date(user.trialEndsAt)) : 'soon';
      const name = user.fullName || user.email;
      await sendTransactional({
        to: user.email,
        subject: 'Your FreightMind trial ends in 5 days',
        htmlBody: `
          <p>Hi ${name},</p>
          <p>Your 30-day free trial expires on <strong>${expiryDate}</strong>.</p>
          <p>Keep full access to your fleet data, routes, and logistics tools — choose your plan today.</p>
          <p style="text-align:center;margin:32px 0;">
            <a href="${APP_URL}/pricing" style="background:#0EA5E9;color:#fff;padding:12px 28px;border-radius:6px;text-decoration:none;font-weight:bold;">Choose Your Plan →</a>
          </p>
          <p>Questions? Reply to this email — we're happy to help.</p>
        `,
        textBody: `Hi ${name},\n\nYour FreightMind trial expires on ${expiryDate}.\nChoose your plan: ${APP_URL}/pricing`,
      });
      await db.update(users)
        .set({ reminderSent5d: new Date() })
        .where(eq(users.id, user.id));
      console.log(`[trial-reminders] 5-day reminder sent to ${user.email}`);
    } catch (err) {
      console.error(`[trial-reminders] Failed to send 5-day reminder to ${user.email}:`, err);
    }
  }
}

async function send2DayReminders() {
  const now = new Date();
  const in1Day = new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000);
  const in2Days = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);

  const expiringSoon = await db.query.users.findMany({
    where: and(
      eq(users.subscriptionStatus, 'trial'),
      isNull(users.reminderSent2d),
      gte(users.trialEndsAt, in1Day),
      lte(users.trialEndsAt, in2Days)
    ),
    columns: { id: true, email: true, fullName: true, trialEndsAt: true },
  });

  for (const user of expiringSoon) {
    try {
      const expiryDate = user.trialEndsAt ? formatDate(new Date(user.trialEndsAt)) : 'soon';
      const name = user.fullName || user.email;
      await sendTransactional({
        to: user.email,
        subject: '⚠️ 2 days left on your FreightMind trial',
        htmlBody: `
          <p>Hi ${name},</p>
          <p>Your FreightMind trial expires on <strong>${expiryDate}</strong>.</p>
          <p>Don't lose access to your routes and fleet data. Subscribe now to keep everything.</p>
          <p style="text-align:center;margin:32px 0;">
            <a href="${APP_URL}/pricing" style="background:#F97316;color:#fff;padding:12px 28px;border-radius:6px;text-decoration:none;font-weight:bold;">Upgrade Now →</a>
          </p>
          <p>Questions? Reply to this email — we're here to help.</p>
        `,
        textBody: `Hi ${name},\n\nYour FreightMind trial expires on ${expiryDate}.\nUpgrade now: ${APP_URL}/pricing`,
      });
      await db.update(users)
        .set({ reminderSent2d: new Date() })
        .where(eq(users.id, user.id));
      console.log(`[trial-reminders] 2-day reminder sent to ${user.email}`);
    } catch (err) {
      console.error(`[trial-reminders] Failed to send 2-day reminder to ${user.email}:`, err);
    }
  }
}

async function sendExpiredEmails() {
  const now = new Date();

  const expired = await db.query.users.findMany({
    where: and(
      eq(users.subscriptionStatus, 'trial'),
      isNull(users.reminderSentExpired),
      lt(users.trialEndsAt, now)
    ),
    columns: { id: true, email: true, fullName: true },
  });

  for (const user of expired) {
    try {
      const name = user.fullName || user.email;
      await sendTransactional({
        to: user.email,
        subject: 'Your FreightMind trial has ended',
        htmlBody: `
          <p>Hi ${name},</p>
          <p>Your 30-day FreightMind trial has ended.</p>
          <p>Subscribe now to continue managing your fleet, routes, and shipments without interruption.</p>
          <p style="text-align:center;margin:32px 0;">
            <a href="${APP_URL}/pricing" style="background:#0EA5E9;color:#fff;padding:12px 28px;border-radius:6px;text-decoration:none;font-weight:bold;">Choose Your Plan →</a>
          </p>
          <p>Questions? Reply to this email — we're happy to help.</p>
        `,
        textBody: `Hi ${name},\n\nYour FreightMind trial has ended.\nChoose a plan to continue: ${APP_URL}/pricing`,
      });
      await db.update(users)
        .set({ reminderSentExpired: new Date(), subscriptionStatus: 'expired' })
        .where(eq(users.id, user.id));
      console.log(`[trial-reminders] Expiry email sent to ${user.email}`);
    } catch (err) {
      console.error(`[trial-reminders] Failed to send expiry email to ${user.email}:`, err);
    }
  }
}

export async function runTrialReminders() {
  console.log('[trial-reminders] Running trial reminder job...');
  await Promise.allSettled([
    send5DayReminders(),
    send2DayReminders(),
    sendExpiredEmails(),
  ]);
  console.log('[trial-reminders] Trial reminder job complete.');
}

export function startTrialReminderJob() {
  // Run once on startup, then every 24 hours
  runTrialReminders();
  setInterval(runTrialReminders, 24 * 60 * 60 * 1000);
  console.log('[trial-reminders] Daily reminder job scheduled.');
}
