import { Module } from '@nestjs/common';
import { RateLimitGuard } from '../common/rate-limit.guard';
import { LeadsController } from './leads.controller';
import { LeadsService } from './leads.service';
import { NotifyService } from './notify.service';

@Module({
  controllers: [LeadsController],
  providers: [LeadsService, NotifyService, RateLimitGuard],
})
export class LeadsModule {}
