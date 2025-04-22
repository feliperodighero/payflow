import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { EmailService } from 'src/modules/emails/emails.service';
import { UserChangePasswordEvent } from 'src/events/user.events';
import * as fs from 'fs';
import * as path from 'path';


@Injectable()
export class UserChangePasswordListener {
  constructor(private readonly emailService: EmailService) { }

  @OnEvent('user.changePassword')
  async handleUserChangePasswordEvent(event: UserChangePasswordEvent) {
    const { email, first_name, token } = event;

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const confirmationUrl = `${frontendUrl}/auth/validate?email=${email}&token=${token}`;

    const templatePath = path.join(
      __dirname, '..', 'shared', 'emails', 'templates', 'email-change-password.template.html'
    );
    let template = fs.readFileSync(templatePath, 'utf8');

    template = template.replace('{{confirmationUrl}}', confirmationUrl);
    template = template.replace('{{first_name}}', first_name);

    await this.emailService.sendEmail(email, 'Alteração de Senha', template);
  }
}
