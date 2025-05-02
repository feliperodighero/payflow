import { Module } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { CoreModule } from '@app/domain/core/core.module';
import { InfraModule } from '@app/infra/infra.module';

@Module({
  imports: [
    CoreModule,
    InfraModule
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService],
  exports: [PaymentsService],
})
export class PaymentsModule { }
