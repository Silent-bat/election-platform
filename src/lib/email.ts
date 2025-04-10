import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendWelcomeEmail(email: string, name: string) {
  try {
    await resend.emails.send({
      from: 'Election <noreply@yourdomain.com>',
      to: email,
      subject: 'Welcome to the Online Voting Platform',
      html: `
        <div>
          <h1>Welcome, ${name}!</h1>
          <p>Thank you for joining our online voting platform. You're now ready to participate in upcoming elections.</p>
          <p>Your account has been successfully created, and you can now log in to view available elections.</p>
          <p>Best regards,<br/>The Election Team</p>
        </div>
      `,
    });
  } catch (error) {
    console.error('Error sending welcome email:', error);
  }
}

export async function sendVoteConfirmationEmail(email: string, name: string, electionTitle: string) {
  try {
    await resend.emails.send({
      from: 'Election <noreply@yourdomain.com>',
      to: email,
      subject: 'Vote Confirmation',
      html: `
        <div>
          <h1>Vote Confirmation</h1>
          <p>Hello ${name},</p>
          <p>Your vote for the "${electionTitle}" has been successfully recorded.</p>
          <p>Thank you for participating in this democratic process.</p>
          <p>Best regards,<br/>The Election Team</p>
        </div>
      `,
    });
  } catch (error) {
    console.error('Error sending vote confirmation email:', error);
  }
} 