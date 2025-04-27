import { Module } from '@nestjs/common';
import { EmailModule } from 'src/infraestructure/emails/emails.module';
import { EmailConfirmationListener } from 'src/listeners/email-confirmation.listener';
import { UserChangePasswordListener } from './user-change-password.listener';
import { UserInviteToOrgListener } from './user-invite-to-org.listener';

@Module({
  imports: [EmailModule],
  providers: [EmailConfirmationListener, UserChangePasswordListener, UserInviteToOrgListener],
  exports: [EmailConfirmationListener, UserChangePasswordListener, UserInviteToOrgListener],
})
export class ListenersModule { }
