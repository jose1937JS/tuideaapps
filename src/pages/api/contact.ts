export const prerender = false;

import type { APIRoute } from 'astro';
import { z } from 'astro/zod';
import { Resend } from 'resend';
import siteConfig from '@/config/site.config';

// Escape user-supplied values before they are interpolated into the
// notification email's HTML, so a message containing markup (links,
// tracking pixels, spoofed content) can't render in the recipient's inbox.
const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.email('Please enter a valid email address'),
  phone: z.string().max(30).optional(),
  subject: z.string().max(200).optional(),
  appType: z.string().max(200).optional(),
  targetAudience: z.string().max(500).optional(),
  monetization: z.string().max(500).optional(),
  message: z.string().min(10, 'Message must be at least 10 characters').max(20000),
  honeypot: z.string().max(0), // Anti-spam: must be empty
});

export const POST: APIRoute = async ({ request }) => {
  try {
    const formData = await request.formData();

    const data = {
      name: formData.get('name')?.toString() || '',
      email: formData.get('email')?.toString() || '',
      phone: formData.get('phone')?.toString() || '',
      subject: formData.get('subject')?.toString() || '',
      appType: formData.get('appType')?.toString() || '',
      targetAudience: formData.get('targetAudience')?.toString() || '',
      monetization: formData.get('monetization')?.toString() || '',
      message: formData.get('message')?.toString() || '',
      honeypot: formData.get('honeypot')?.toString() || '',
    };

    // Validate
    const result = contactSchema.safeParse(data);

    if (!result.success) {
      const fieldErrors: Record<string, string[]> = {};
      for (const error of result.error.issues) {
        const field = error.path[0] as string;
        if (!fieldErrors[field]) {
          fieldErrors[field] = [];
        }
        fieldErrors[field].push(error.message);
      }

      return new Response(
        JSON.stringify({ success: false, errors: fieldErrors }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Honeypot check (bot detection)
    if (result.data.honeypot) {
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Send email via Resend
    const apiKey = import.meta.env.RESEND_API_KEY;
    if (!apiKey) {
      console.error('RESEND_API_KEY is not set');
      return new Response(
        JSON.stringify({ success: false, errors: { form: ['Email service is not configured'] } }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const resend = new Resend(apiKey);

    const toEmail = siteConfig.email;
    const fromEmail = import.meta.env.RESEND_FROM_EMAIL || toEmail;
    const siteLabel = siteConfig.name;

    const subject = result.data.subject
      ? `[${siteLabel}] ${result.data.subject}`
      : `[${siteLabel}] New contact from ${result.data.name}`;

    // Parse Editor.js JSON to extract readable text for the email body
    let messageHtml = '';
    try {
      const parsed = JSON.parse(result.data.message) as { blocks?: Array<{ type: string; data: Record<string, unknown> }> };
      if (parsed.blocks) {
        messageHtml = parsed.blocks.map((block) => {
          switch (block.type) {
            case 'header': return `<h${(block.data as { level?: number }).level ?? 2}>${escapeHtml(String((block.data as { text?: string }).text ?? ''))}</h${(block.data as { level?: number }).level ?? 2}>`;
            case 'list': return `<ul>${((block.data as { items?: string[] }).items ?? []).map((i: string) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>`;
            case 'quote': return `<blockquote><p>${escapeHtml(String((block.data as { text?: string }).text ?? ''))}</p><cite>${escapeHtml(String((block.data as { caption?: string }).caption ?? ''))}</cite></blockquote>`;
            default: return `<p>${escapeHtml(String((block.data as { text?: string }).text ?? '')).replace(/\n/g, '<br>')}</p>`;
          }
        }).join('');
      } else {
        messageHtml = `<p>${escapeHtml(result.data.message).replace(/\n/g, '<br>')}</p>`;
      }
    } catch {
      messageHtml = `<p>${escapeHtml(result.data.message).replace(/\n/g, '<br>')}</p>`;
    }

    const { error } = await resend.emails.send({
      from: `Contact Form <${fromEmail}>`,
      to: toEmail,
      replyTo: result.data.email,
      subject,
      html: `
        <p><strong>Name:</strong> ${escapeHtml(result.data.name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(result.data.email)}</p>
        ${result.data.phone ? `<p><strong>Phone:</strong> ${escapeHtml(result.data.phone)}</p>` : ''}
        ${result.data.appType ? `<p><strong>Project Type:</strong> ${escapeHtml(result.data.appType)}</p>` : ''}
        ${result.data.targetAudience ? `<p><strong>Target Audience:</strong> ${escapeHtml(result.data.targetAudience)}</p>` : ''}
        ${result.data.monetization ? `<p><strong>Monetization Model:</strong> ${escapeHtml(result.data.monetization)}</p>` : ''}
        <hr />
        <p><strong>Idea Description:</strong></p>
        ${messageHtml}
      `,
    });

    if (error) {
      console.error('Resend error:', error);
      return new Response(
        JSON.stringify({ success: false, errors: { form: [error.message || 'Failed to send email'] } }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Contact form error:', error);

    return new Response(
      JSON.stringify({ success: false, errors: { form: ['An unexpected error occurred'] } }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
