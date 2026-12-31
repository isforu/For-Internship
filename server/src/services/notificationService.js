import { Notification } from '../models/SystemModels.js';
import { sendEmail } from './emailService.js';

export async function createNotification({
  userId,
  userEmail = null,
  title,
  message,
  type = 'info',
  sendMail = false,
}) {
  const note = await Notification.create({
    userId,
    title,
    message,
    type,
    isRead: false,
  });

  if (sendMail && userEmail) {
    await sendEmail({
      to: userEmail,
      subject: `INTERNIQO: ${title}`,
      text: message,
    });
  }

  return note;
}
