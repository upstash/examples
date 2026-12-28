import {
  BadRequestException,
  Controller,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { AppService } from './app.service.js';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Post('/shorten')
  shorterUrl(
    @Query('linkToShorten') linkToShorten?: string,
    @Query('userId') userId?: string,
  ) {
    if (!linkToShorten || !userId) {
      throw new BadRequestException('linkToShorten and userId are required');
    }
    return this.appService.setShortUrlToCache(linkToShorten, userId);
  }

  @Get('/get-shortened-url/:id')
  getShortenedUrl(@Param('id') id: string) {
    return this.appService.getShortUrlFromCache(id);
  }

  @Get('/get-all-shortened-url/:id')
  getAllShortenedUrl(@Param('id') id: string) {
    return this.appService.getAllShortUrlsFromCacheForUser(id);
  }
}
