import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class EmailService {
  private resendClient: Resend;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('RESEND_API_KEY');
    this.resendClient = new Resend(apiKey);
  }

  async sendEmail(to: string, subject: string, template: string): Promise<void> {

    console.log('Enviando e-mail para:', to);
    console.log('Assunto do e-mail:', subject);
    console.log('Template do e-mail:', template);

    try {
      await this.resendClient.emails.send({
        from: this.configService.get<string>('TRANSACTIONAL_EMAIL') || '',
        to: to,
        subject: subject,
        html: template,
      });
    } catch (error) {
      console.error('Erro ao enviar o e-mail:', error);
    }
  }
}
