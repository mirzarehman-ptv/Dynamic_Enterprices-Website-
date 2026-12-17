import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { z } from 'zod';
import { SITE } from '@/lib/site';
import { checkRateLimit } from '@/lib/rateLimit';

const newsletterSchema = z.object({
  email: z.string().trim().email().max(200),
});

export async function POST(request: NextRequest): Promise<NextResponse> {
  const ip = request.headers.get('x-forwarded-for') ?? 'unknown';

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: 'Too many requests. Try again in a minute.' },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid form data.' }, { status: 400 });
  }

  const parsed = newsletterSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid form data.' }, { status: 400 });
  }

  const { email } = parsed.data;

  try {
    // Constructed per-request, inside this try/catch: matches the same
    // defensive pattern as the other Resend routes — a client SDK that
    // validates credentials synchronously at construction must not throw
    // at module load time.
    const resend = new Resend(process.env.RESEND_API_KEY);

    const { error: sendError } = await resend.emails.send({
      from: `${SITE.name} Website <noreply@mail.dynamicenterprises.pk>`,
      to: SITE.email,
      replyTo: email,
      subject: 'New newsletter signup',
      text: `New newsletter signup from the footer form: ${email}`,
    });

    // The Resend SDK resolves with an `error` field on API failures instead
    // of throwing, so a failed send must be checked explicitly or it is
    // silently treated as a success.
    if (sendError) {
      console.error('Resend newsletter email failed:', sendError);
      return NextResponse.json({ error: 'Failed to subscribe.' }, { status: 502 });
    }
  } catch (error: unknown) {
    console.error(
      'Resend newsletter email failed:',
      error instanceof Error ? error.message : error,
    );
    return NextResponse.json({ error: 'Failed to subscribe.' }, { status: 502 });
  }

  return NextResponse.json({ success: true });
}
