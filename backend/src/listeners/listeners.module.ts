import { Module } from '@nestjs/common';
import { EmailModule } from 'src/modules/emails/emails.module';
import { EmailConfirmationListener } from 'src/listeners/email-confirmation.listener';
import { UserInviteToOrgListener } from './user-invite-to-org.listener';

@Module({
  imports: [EmailModule],
  providers: [EmailConfirmationListener, UserInviteToOrgListener],
  exports: [EmailConfirmationListener, UserInviteToOrgListener],
})
export class ListenersModule { }
