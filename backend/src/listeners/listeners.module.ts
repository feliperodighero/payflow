import { Module } from '@nestjs/common';
import { EmailModule } from 'src/modules/emails/emails.module';
import { EmailConfirmationListener } from 'src/listeners/email-confirmation.listener';

@Module({
  imports: [EmailModule],
  providers: [EmailConfirmationListener],
  exports: [EmailConfirmationListener],
})
export class ListenersModule {}
