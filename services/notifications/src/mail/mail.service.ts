import { Injectable, Inject } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MailService {
  constructor(
    @Inject('MAIL_TRANSPORTER')
    private readonly mailTransporter: nodemailer.Transporter,
    private readonly configService: ConfigService,
  ) {}

  async sendMail(options: nodemailer.SendMailOptions): Promise<void> {
    const defaultFrom = this.configService.get<string>(
      'MAIL_FROM',
      '"Nombre Empresa" <no-reply@example.com>',
    );

    const mailOptions = {
      ...options,
      from: options.from || defaultFrom,
    };

    await this.mailTransporter.sendMail(mailOptions);
  }
}
