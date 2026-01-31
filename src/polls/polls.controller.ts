import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreatePollDto } from './dto/create-poll.dto';
import { UpdatePollDto } from './dto/update-poll.dto';
import { PollsService } from './polls.service';

@Controller('polls')
export class PollsController {
  constructor(private readonly pollsService: PollsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Body() createPollDto: CreatePollDto,
    @GetUser('userId') userId: number,
  ) {
    return this.pollsService.create(createPollDto, userId);
  }

  @Get()
  findAll() {
    return this.pollsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.pollsService.findOne(+id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id') id: string,
    @Body() updatePollDto: UpdatePollDto,
    @GetUser('userId') userId: number,
  ) {
    return this.pollsService.update(+id, updatePollDto, userId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string, @GetUser('userId') userId: number) {
    return this.pollsService.remove(+id, userId);
  }

  @Get(':id/report')
  getReport(@Param('id', ParseIntPipe) id: number) {
    return this.pollsService.getPollReport(id);
  }
}
