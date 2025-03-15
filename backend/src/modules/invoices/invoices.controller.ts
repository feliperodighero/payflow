import { Controller } from '@nestjs/common';
import { Invoice } from '../../entities/invoice.entity';
import { InvoicesService } from './invoices.service';

@Controller('invoices')
export class InvoicesController {
    constructor(public service: InvoicesService) { }
}
