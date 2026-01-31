import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateVoteDto } from './dto/create-vote.dto';
import { VotesService } from './votes.service';

@Controller('polls/:pollId/votes')
export class VotesController {
  constructor(private readonly votesService: VotesService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async vote(
    @Param('pollId', ParseIntPipe) pollId: number,
    @Body() dto: CreateVoteDto,
    @GetUser('userId') userId: number,
  ) {
    return this.votesService.castVote(pollId, dto.optionId, userId);
  }
}
