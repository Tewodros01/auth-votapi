import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from 'generated/prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class VotesService {
  constructor(private prisma: PrismaService) {}

  async castVote(pollId: number, optionId: number, userId: number) {
    const poll = await this.prisma.poll.findUnique({
      where: {
        id: pollId,
      },
      include: {
        options: true,
      },
    });

    if (!poll || poll.isDeleted) {
      throw new NotFoundException(`Poll with Id ${pollId} Not Found`);
    }

    if (poll.status !== 'ACTIVE')
      throw new BadRequestException('This poll is not accepting poll');

    const optionExits = poll.options.some((opt) => opt.id === optionId);

    if (!optionExits)
      throw new BadRequestException('This option is not belongs to this poll');

    try {
      return await this.prisma.vote.create({
        data: {
          pollId,
          optionId,
          userId,
        },
      });
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P20002')
          throw new ConflictException('You have already voted');
      }
      throw error;
    }
  }
}
