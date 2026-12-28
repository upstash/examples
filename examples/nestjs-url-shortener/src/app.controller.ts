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
    // Only web links: a client that opens the URL must not run a javascript: or data: one
    if (!/^https?:\/\//i.test(linkToShorten) || !URL.canParse(linkToShorten)) {
      throw new BadRequestException('linkToShorten must be an http(s) URL');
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
