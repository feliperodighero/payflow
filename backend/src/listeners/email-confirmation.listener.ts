import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { EmailService } from 'src/modules/emails/emails.service';
import { AuthEmailConfirmationEvent } from '../events/auth.events';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class EmailConfirmationListener {
  constructor(private readonly emailService: EmailService) {}

  @OnEvent('auth.emailConfirmation')
  async handleEmailConfirmationEvent(event: AuthEmailConfirmationEvent) {
    const { email, first_name, token } = event;

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const confirmationUrl = `${frontendUrl}/auth/validate?email=${email}&token=${token}`;

    const templatePath = path.join(
      process.cwd(),
      'src/shared/emails/templates/email-confirmation.template.html'
    );
    let template = fs.readFileSync(templatePath, 'utf8');

    template = template.replace('{{confirmationUrl}}', confirmationUrl);
    template = template.replace('{{first_name}}', first_name);

    await this.emailService.sendEmail(
      email,
      'Confirmação de Conta',
      template
    );
  }
}