import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { EmailService } from 'src/modules/emails/emails.service';
import { UserInviteToOrgEvent } from 'src/events/user.events';

@Injectable()
export class UserInviteToOrgListener {
  constructor(private readonly emailService: EmailService) { }

  @OnEvent('user.inviteToOrg')
  async handleUserInviteToOrgEvent(event: UserInviteToOrgEvent) {
    const { email, token, organizationName } = event;

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const confirmationUrl = `${frontendUrl}/auth/validate?email=${email}&token=${token}`;

    await this.emailService.sendEmail(
      email,
      'Convidado para uma nova organização',                   // TODO: CRIAR TEMPLATES EMAIL
      `<p>Olá! Voce foi convidado para uma nova organização: ${organizationName}. Para aceitar a convidação, clique no link abaixo:</p>
      <p><a href="${confirmationUrl}">Aceitar Convidação</a></p>`
    );
  }
}