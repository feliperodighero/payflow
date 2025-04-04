import { Module } from '@nestjs/common';
import { EmailModule } from 'src/modules/emails/emails.module';

@Module({
  imports: [EmailModule],
  providers: [],
  exports: [],
})
export class EventsModule {}
