import nodemailer from 'nodemailer';
import SiteSetting from '../models/SiteSetting.js';
import { isDbConnected } from '../config/db.js';
import { fallbackStore } from '../utils/fallbackStore.js';

function formatWhatsAppText(inquiry) {
  const lines = [
    '*New Enquiry - TARK SAFETY*',
    '',
    `*Name:* ${inquiry.name}`,
    `*Email:* ${inquiry.email}`,
    `*Phone:* ${inquiry.phone}`,
  ];
  if (inquiry.companyName) lines.push(`*Company:* ${inquiry.companyName}`);
  if (inquiry.category) lines.push(`*Category:* ${inquiry.category}`);
  if (inquiry.productName) lines.push(`*Product:* ${inquiry.productName}`);
  if (inquiry.subject) lines.push(`*Subject:* ${inquiry.subject}`);
  lines.push(`*Message:* ${inquiry.message}`);
  return lines.join('\n');
}

function formatEmailHtml(inquiry) {
  const esc = (val = '') =>
    String(val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  return `
    <div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#1e293b;">
      <p style="margin:0 0 12px;">You have received a new enquiry from the TARK SAFETY contact form:</p>
      <p style="margin:0 0 6px;"><strong>Name:</strong> ${esc(inquiry.name)}</p>
      <p style="margin:0 0 6px;"><strong>Email:</strong> ${esc(inquiry.email)}</p>
      <p style="margin:0 0 6px;"><strong>Phone:</strong> ${esc(inquiry.phone)}</p>
      ${inquiry.companyName ? `<p style="margin:0 0 6px;"><strong>Company:</strong> ${esc(inquiry.companyName)}</p>` : ''}
      ${inquiry.category ? `<p style="margin:0 0 6px;"><strong>Category:</strong> ${esc(inquiry.category)}</p>` : ''}
      ${inquiry.productName ? `<p style="margin:0 0 6px;"><strong>Product:</strong> ${esc(inquiry.productName)}</p>` : ''}
      ${inquiry.subject ? `<p style="margin:0 0 6px;"><strong>Subject:</strong> ${esc(inquiry.subject)}</p>` : ''}
      <p style="margin:12px 0 4px;"><strong>Message:</strong></p>
      <p style="margin:0;white-space:pre-wrap;">${esc(inquiry.message)}</p>
    </div>
  `;
}

async function getNotificationTargets() {
  try {
    if (isDbConnected()) {
      const settings = await SiteSetting.findOne().lean();
      if (settings) return settings;
    }
  } catch {
    // Fall back to in-memory settings
  }
  return fallbackStore.settings || {};
}

async function sendEmailNotification(inquiry, settings) {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const to = settings.companyEmail || process.env.NOTIFY_EMAIL_TO || user;

  if (!user || !pass || !to) {
    return { sent: false, reason: 'SMTP_USER/SMTP_PASS not configured' };
  }

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const transporter = host
    ? nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      })
    : nodemailer.createTransport({
        service: 'gmail',
        auth: { user, pass },
      });

  await transporter.sendMail({
    from: `"TARK SAFETY" <${user}>`,
    to,
    subject: `Contact Enquiry: ${inquiry.subject || inquiry.category || inquiry.name}`,
    text: formatWhatsAppText(inquiry).replace(/\*/g, '').replace(/\n/g, '\r\n'),
    html: formatEmailHtml(inquiry),
  });

  return { sent: true, to };
}

async function sendWhatsAppNotification(inquiry, settings) {
  const rawPhone = settings.whatsappNumber || process.env.WHATSAPP_NOTIFY_TO || process.env.WHATSAPP_NUMBER || '';
  const phone = String(rawPhone).replace(/[^\d]/g, '');
  const message = formatWhatsAppText(inquiry);

  const cloudToken = process.env.WHATSAPP_CLOUD_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (cloudToken && phoneNumberId && phone) {
    const res = await fetch(`https://graph.facebook.com/v20.0/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cloudToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: phone,
        type: 'text',
        text: { body: message },
      }),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`WhatsApp Cloud API error: ${errText}`);
    }
    return { sent: true, provider: 'meta-cloud', to: phone };
  }

  const callmebotKey = (settings.callmebotApiKey || '').trim() || process.env.CALLMEBOT_API_KEY;
  if (callmebotKey && phone) {
    const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(phone)}&text=${encodeURIComponent(message)}&apikey=${encodeURIComponent(callmebotKey)}`;
    const res = await fetch(url);
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`CallMeBot error: ${errText}`);
    }
    return { sent: true, provider: 'callmebot', to: phone };
  }

  return { sent: false, reason: 'WhatsApp API not configured' };
}

export async function notifyNewInquiry(inquiry) {
  const settings = await getNotificationTargets();

  const [emailResult, whatsappResult] = await Promise.allSettled([
    sendEmailNotification(inquiry, settings),
    sendWhatsAppNotification(inquiry, settings),
  ]);

  const email =
    emailResult.status === 'fulfilled'
      ? emailResult.value
      : { sent: false, reason: emailResult.reason?.message || 'Email failed' };

  const whatsapp =
    whatsappResult.status === 'fulfilled'
      ? whatsappResult.value
      : { sent: false, reason: whatsappResult.reason?.message || 'WhatsApp failed' };

  if (!email.sent) console.warn('[Inquiry Notify] Email:', email.reason);
  if (!whatsapp.sent) console.warn('[Inquiry Notify] WhatsApp:', whatsapp.reason);

  return { email, whatsapp };
}
