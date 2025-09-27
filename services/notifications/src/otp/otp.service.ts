import { Injectable } from '@nestjs/common';
import { MailService } from 'src/mail/mail.service';
import { Twilio } from 'twilio';

@Injectable()
export class OTPService {
  private twilioClient: Twilio;

  constructor(private readonly mailService: MailService) {
    this.twilioClient = new Twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN,
    );
  }

  async sendByEmail(email: string, code: string): Promise<void> {
    await this.mailService.sendMail({
      to: email,
      subject: 'Inicio de Sesión',
      html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f9f9f9;">
              <div style="text-align: center; margin-bottom: 20px;">
                <h2 style="color: #007BFF;">Dashroute</h2>
              </div>
                <p>Estimado/a cliente,</p>
                <p>Este es su código de verificación para continuar con el inicio de Sesión:</p>
              <div style="margin: 20px 0; padding: 10px; background-color: #333; color: #fff; text-align: center; border-radius: 5px;">
                <strong>${code}</strong>
              </div>
                <p>Gracias por elegirnos. Si tienes alguna consulta, no dudes en contactarnos.</p>
                <p>Atentamente,</p>
                <p><strong>Equipo de Dashroute</strong></p>
            </div>`,
    });
  }

  async sendBySMS(phoneNumber: string, code: string): Promise<void> {
    await this.twilioClient.messages.create({
      body: `Your Verification code is ${code}`,
      from: process.env.AUTH_TWILIO_PHONE_NUMBER,
      to: phoneNumber,
    });
  }
}
