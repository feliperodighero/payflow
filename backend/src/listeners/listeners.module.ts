import { Module } from '@nestjs/common';
import { EmailModule } from 'src/infraestructure/emails/emails.module';
import { UserListener } from './user.listener';
@Module({
  imports: [EmailModule],
  providers: [UserListener],
  exports: [UserListener],
})
export class ListenersModule { }
