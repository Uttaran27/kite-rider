import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { InjectConnection } from '@nestjs/mongoose';
import type { Connection } from 'mongoose';

import { AppService } from './app.service.js';

@ApiTags('health')
@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    @InjectConnection() private readonly connection: Connection,
  ) {}

  @Get('health')
  @ApiOperation({ summary: 'API + MongoDB health check' })
  getHealth() {
    return this.appService.getHealth(this.connection.readyState);
  }
}
