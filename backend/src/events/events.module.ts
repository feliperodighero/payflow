import { Module } from '@nestjs/common';
import { EmailConfirmationListener } from 'src/listeners/email-confirmation.listener';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { EmailModule } from 'src/modules/emails/emails.module';

@Module({
  imports: [EventEmitterModule.forRoot(), EmailModule],
  providers: [EmailConfirmationListener],
  exports: [EmailConfirmationListener],
})
export class EventsModule {}
