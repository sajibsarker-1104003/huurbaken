import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBody,
  ApiHeader,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { LeadInput, leadSchema } from '@huurbaken/shared';
import { LeadStatus } from '@prisma/client';
import type { Request } from 'express';
import { AdminAuthGuard } from '../common/admin-auth.guard';
import { RateLimitGuard } from '../common/rate-limit.guard';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { LeadsService } from './leads.service';

@ApiTags('leads')
@Controller('leads')
export class LeadsController {
  constructor(private readonly leads: LeadsService) {}

  @Post()
  @HttpCode(201)
  @UseGuards(RateLimitGuard)
  @ApiOperation({ summary: 'Submit a property owner lead (test data only)' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        name: 'Test Eigenaar',
        email: 'test@example.com',
        phone: '+31 6 12345678',
        propertyType: 'apartment',
        city: 'Utrecht',
        postcode: '3511 AB',
        units: 4,
        currentlyRented: 'yes',
        monthlyRent: 3200,
        message: 'Testbericht',
        consent: true,
        locale: 'nl',
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Lead stored' })
  @ApiResponse({ status: 400, description: 'Validation failed (issues[].code)' })
  @ApiResponse({ status: 409, description: 'Duplicate submission within window' })
  @ApiResponse({ status: 429, description: 'Rate limited' })
  create(@Body(new ZodValidationPipe(leadSchema)) body: LeadInput, @Req() req: Request) {
    return this.leads.create(body, req.ip ?? '');
  }

  // ─── Admin endpoints ───────────────────────────────────────────────

  @Get()
  @UseGuards(AdminAuthGuard)
  @ApiOperation({ summary: '[Admin] List leads' })
  @ApiHeader({ name: 'X-Admin-Key', required: true })
  @ApiQuery({ name: 'status', required: false, enum: ['NEW', 'CONTACTED', 'CLOSED'] })
  @ApiQuery({ name: 'take', required: false })
  @ApiQuery({ name: 'skip', required: false })
  @ApiResponse({ status: 200, description: 'Paginated leads' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  list(
    @Query('status') status?: LeadStatus,
    @Query('take') take?: string,
    @Query('skip') skip?: string,
  ) {
    return this.leads.findAll({
      status,
      take: take ? Number(take) : undefined,
      skip: skip ? Number(skip) : undefined,
    });
  }

  @Get('stats')
  @UseGuards(AdminAuthGuard)
  @ApiOperation({ summary: '[Admin] Lead statistics' })
  @ApiHeader({ name: 'X-Admin-Key', required: true })
  stats() {
    return this.leads.stats();
  }

  @Get(':id')
  @UseGuards(AdminAuthGuard)
  @ApiOperation({ summary: '[Admin] Get single lead' })
  @ApiHeader({ name: 'X-Admin-Key', required: true })
  getOne(@Param('id') id: string) {
    return this.leads.findOne(id);
  }

  @Patch(':id/status')
  @UseGuards(AdminAuthGuard)
  @ApiOperation({ summary: '[Admin] Update lead status' })
  @ApiHeader({ name: 'X-Admin-Key', required: true })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['status'],
      properties: { status: { type: 'string', enum: ['NEW', 'CONTACTED', 'CLOSED'] } },
    },
  })
  updateStatus(@Param('id') id: string, @Body('status') status: LeadStatus) {
    return this.leads.updateStatus(id, status);
  }
}
