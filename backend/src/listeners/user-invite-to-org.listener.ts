import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { EmailService } from 'src/modules/emails/emails.service';
import { UserInviteToOrgEvent } from 'src/events/user.events';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class UserInviteToOrgListener {
  constructor(private readonly emailService: EmailService) { }

  @OnEvent('user.inviteToOrg')
  async handleUserInviteToOrgEvent(event: UserInviteToOrgEvent) {
    const { email, token, organizationName } = event;

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const confirmationUrl = `${frontendUrl}/auth/accept-invitation?email=${email}&token=${token}`;

    const templatePath = path.join(
      __dirname, '..', 'shared', 'emails', 'templates', 'email-invite-user-to-org.template.html',
    );
    let template = fs.readFileSync(templatePath, 'utf8');

    template = template.replace('{{confirmationUrl}}', confirmationUrl);
    template = template.replace('{{organization_name}}', organizationName);

    await this.emailService.sendEmail(
      email,
      'Convite para organização',
      template,
    );
  }
}
