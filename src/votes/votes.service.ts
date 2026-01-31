import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VotesService {
  constructor(private prisma: PrismaService) {}

  async castVote(pollId: number, optionId: number, userId: number) {
    const poll = await this.prisma.poll.findUnique({
      where: { id: pollId },
      include: { options: true },
    });

    if (!poll || poll.isDeleted) throw new NotFoundException('Poll not found');
    if (poll.status !== 'ACTIVE')
      throw new BadRequestException('This poll is not accepting votes');

    const optionExists = poll.options.some((opt) => opt.id === optionId);
    if (!optionExists)
      throw new BadRequestException('This option does not belong to this poll');

    try {
      return await this.prisma.vote.create({
        data: {
          pollId,
          optionId,
          userId,
        },
      });
    } catch (error: any) {
      if (error.code === 'P2002') {
        throw new ConflictException('You have already voted on this poll');
      }
      throw error;
    }
  }
}
