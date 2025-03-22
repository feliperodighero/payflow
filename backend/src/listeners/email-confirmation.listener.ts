import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { EmailService } from 'src/modules/emails/emails.service';
import { AuthEmailConfirmationEvent } from '../events/auth.events';

@Injectable()
export class EmailConfirmationListener {
  constructor(private readonly emailService: EmailService) {}

  @OnEvent('auth.emailConfirmation')
  async handleEmailConfirmationEvent(event: AuthEmailConfirmationEvent) {
    const { email, token } = event;

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const confirmationUrl = `${frontendUrl}/auth/validate?email=${email}&token=${token}`;

    await this.emailService.sendEmail(
      email,
      'Confirmação de Conta',                   // TODO: CRIAR TEMPLATES EMAIL
      `<p>Olá! Para confirmar sua conta, clique no link abaixo:</p>
       <p><a href="${confirmationUrl}">Confirmar Conta</a></p>`
    );
  }
}