import { Body, Controller, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { LeadInput, leadSchema } from '@huurbaken/shared';
import type { Request } from 'express';
import { RateLimitGuard } from '../common/rate-limit.guard';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { LeadsService } from './leads.service';

@ApiTags('leads')
@Controller('leads')
export class LeadsController {
  constructor(private readonly leads: LeadsService) {}

  @Post()
  @HttpCode(201)
  @UseGuards(RateLimitGuard) // guards run before pipes: cheap rejection first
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
}
