import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { EmailService } from '@app/infra/emails/emails.service';
import { AuthEmailConfirmationEvent } from '../../events/auth.events';
import * as fs from 'fs';
import * as path from 'path';
import { UserChangePasswordEvent, UserInviteToOrgEvent } from '@app/domain/events/user.events';

@Injectable()
export class UserListener {
    constructor(private readonly emailService: EmailService) { }

    @OnEvent('auth.emailConfirmation')
    async handleEmailConfirmationEvent(event: AuthEmailConfirmationEvent) {
        const { email, first_name, token } = event;

        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        const confirmationUrl = `${frontendUrl}/auth/validate?email=${email}&token=${token}`;

        const templatePath = path.join(
            __dirname, '..', '..', 'libs', 'domain', 'shared', 'templates', 'email-confirmation.template.html'
        );
        let template = fs.readFileSync(templatePath, 'utf8');

        template = template.replace('{{confirmationUrl}}', confirmationUrl);
        template = template.replace('{{first_name}}', first_name);

        await this.emailService.sendEmail(email, 'Confirmação de Conta', template);
    }

    @OnEvent('user.inviteToOrg')
    async handleUserInviteToOrgEvent(event: UserInviteToOrgEvent) {
        const { email, token, organizationName } = event;

        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        const confirmationUrl = `${frontendUrl}/auth/accept-invitation?email=${email}&token=${token}`;

        const templatePath = path.join(
            __dirname, '..', '..', 'libs', 'domain', 'shared', 'templates', 'email-invite-user-to-org.template.html',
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

    @OnEvent('user.changePassword')
    async handleUserChangePasswordEvent(event: UserChangePasswordEvent) {
        const { email, first_name, token } = event;

        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        const confirmationUrl = `${frontendUrl}/auth/validate?email=${email}&token=${token}`;

        const templatePath = path.join(
            __dirname, '..', '..', 'libs', 'domain', 'shared', 'templates', 'email-change-password.template.html'
        );
        let template = fs.readFileSync(templatePath, 'utf8');

        template = template.replace('{{confirmationUrl}}', confirmationUrl);
        template = template.replace('{{first_name}}', first_name);

        await this.emailService.sendEmail(email, 'Alteração de Senha', template);
    }
}
