import { Injectable } from '@nestjs/common';
import { MailService } from '../mail/mail.service';
@Injectable()
export class UserService {
  constructor(private readonly mailService: MailService) {}

  async sendRegisterCode(email: string, code: string): Promise<void> {
    await this.mailService.sendMail({
      to: email,
      subject: 'Registro de Usuario',
      html: `
                <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f9f9f9;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <h2 style="color: #007BFF;">Dashroute</h2>
                </div>
                    <p>Estimado/a cliente,</p>
                    <p>Este es su código de verificación para continuar con el Registro:</p>
                <div style="margin: 20px 0; padding: 10px; background-color: #333; color: #fff; text-align: center; border-radius: 5px;">
                    <strong>${code}</strong>
                </div>
                    <p>Gracias por elegirnos. Si tienes alguna consulta, no dudes en contactarnos.</p>
                    <p>Atentamente,</p>
                    <p><strong>Equipo de Dashroute</strong></p>
                </div>`,
    });
  }

  async sendChangePasswordCode(email: string, code: string) {
    await this.mailService.sendMail({
      to: email,
      subject: 'Cambio de Contraseña',
      html: `
                <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f9f9f9;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <h2 style="color: #007BFF;">Dashroute</h2>
                </div>
                    <p>Estimado/a cliente,</p>
                    <p>Este es su código de verificación para continuar con el cambio de contraseña:</p>
                <div style="margin: 20px 0; padding: 10px; background-color: #333; color: #fff; text-align: center; border-radius: 5px;">
                    <strong>${code}</strong>
                </div>
                    <p>NO COMPARTA ESTE CÓDIGO CON NADIE</p>
                    <p>Si no solicito cambio de contraseña ignore este mensaje</p>
                    <p>Atentamente,</p>
                    <p><strong>Equipo de Dashroute</strong></p>
                </div>`,
    });
  }

  async sendResetPasswordCode(email: string, code: string) {
    const dashboardURL = process.env.DASHBOARD_URL || 'http://localhost:8000';
    const resetUrl = `${dashboardURL}/auth/reset-password?email=${email}&code=${code}`;

    await this.mailService.sendMail({
      to: email,
      subject: 'Cambio de Contraseña',
      html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f9f9f9; color: #333;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h2 style="color: #007BFF;">Nombre de la empresa</h2>
        </div>

        <p>Estimado/a cliente,</p>
        <p>Haga clic en el siguiente botón para restablecer su contraseña:</p>

        <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin: 30px auto;">
          <tr>
            <td align="center" bgcolor="#007BFF" style="border-radius: 5px;">
              <a href=${resetUrl} target="_blank" 
                 style="display: inline-block; padding: 12px 20px; font-family: Arial, sans-serif; 
                        font-size: 16px; color: #ffffff; text-decoration: none; border-radius: 5px;">
                Cambiar contraseña
              </a>
            </td>
          </tr>
        </table>

        <p>Si usted no solicitó el cambio de contraseña, por favor ignore este mensaje.</p>

        <p>Atentamente,</p>
        <p><strong>Equipo de Dashroute</strong></p>
      </div>
    `,
    });
  }

  async sendOrderConfirmationEmail(
    email: string,
    orderCode: string,
    trackingUrl: string,
  ): Promise<void> {
    await this.mailService.sendMail({
      from: 'Nombre Empresa" <tucorreo@gmail.com>',
      to: email,
      subject: `Confirmación de Pedido: ${orderCode}`,
      html: `
                <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f9f9f9;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <h2 style="color: #007BFF;">"Nombre de la empresa"</h2>
                </div>
                    <p>Estimado/a cliente,</p>
                    <p>Gracias por tu pedido <strong>${orderCode}</strong>.</p>
                    <p>Puedes realizar el seguimiento de tu pedido haciendo clic en el siguiente enlace:</p>
                <div style="margin: 20px 0; text-align: center;">
                    <a href="${trackingUrl}" target="_blank" 
                       style="display: inline-block; padding: 12px 20px; font-family: Arial, sans-serif; 
                              font-size: 16px; color: #ffffff; background-color: #007BFF; 
                              text-decoration: none; border-radius: 5px;">
                        Rastrear Pedido
                    </a>
                </div>
                    <p>Gracias por elegirnos. Si tienes alguna consulta, no dudes en contactarnos.</p>
                    <p>Atentamente,</p>
                    <p><strong>Equipo de "Nombre de la empresa"</strong></p>
                </div>`,
    });
  }
}
