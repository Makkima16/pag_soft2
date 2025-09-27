import { Module, Global } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MailService } from './mail.service';
import * as nodemailer from 'nodemailer';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: 'MAIL_TRANSPORTER',
      useFactory: (configService: ConfigService) => {
        const gmailUser = configService.get<string>('GMAIL_USER');
        const gmailPassword = configService.get<string>('GMAIL_PASSWORD');

        if (!gmailUser || !gmailPassword) {
          throw new Error('Gmail configuration is missing');
        }

        return nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: gmailUser,
            pass: gmailPassword,
          },
        });
      },
      inject: [ConfigService],
    },
    MailService,
  ],
  exports: [MailService, 'MAIL_TRANSPORTER'],
})
export class MailModule {}
