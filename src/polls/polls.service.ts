import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePollDto } from './dto/create-poll.dto';
import { UpdatePollDto } from './dto/update-poll.dto';

@Injectable()
export class PollsService {
  constructor(private prisma: PrismaService) {}

  async create(createPollDto: CreatePollDto, userId: number) {
    const { options, ...pollData } = createPollDto;

    return this.prisma.poll.create({
      data: {
        ...pollData,
        createdById: userId,
        options: {
          create: options.map((option) => ({
            text: option.text,
          })),
        },
      },
      include: {
        options: true,
      },
    });
  }

  async findAll() {
    return this.prisma.poll.findMany({
      where: { isDeleted: false },
      include: {
        options: true,
        _count: { select: { votes: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const poll = await this.prisma.poll.findUnique({
      where: { id, isDeleted: false },
      include: {
        options: {
          include: {
            _count: { select: { votes: true } },
          },
        },
      },
    });

    if (!poll) throw new NotFoundException(`Poll with ID ${id} not found`);
    return poll;
  }

  async update(id: number, updatePollDto: UpdatePollDto, userId: number) {
    const poll = await this.prisma.poll.findUnique({ where: { id } });

    if (!poll) throw new NotFoundException(`Poll with ID ${id} not found`);

    if (poll.createdById !== userId) {
      throw new ForbiddenException('Unauthorized');
    }

    const { question, status } = updatePollDto;

    return this.prisma.poll.update({
      where: { id },
      data: {
        ...(question && { question }),
        ...(status && { status }),
      },
    });
  }

  async remove(id: number, userId: number) {
    const poll = await this.prisma.poll.findUnique({ where: { id } });

    if (!poll) throw new NotFoundException(`Poll with ID ${id} not found`);

    if (poll.createdById !== userId) {
      throw new ForbiddenException(
        'You are not authorized to delete this poll',
      );
    }

    return this.prisma.poll.update({
      where: { id },
      data: { isDeleted: true },
    });
  }

  async getPollReport(id: number) {
    const poll = await this.prisma.poll.findUnique({
      where: { id, isDeleted: false },
      include: {
        _count: {
          select: { votes: true },
        },
        options: {
          include: {
            _count: {
              select: { votes: true },
            },
          },
        },
      },
    });

    if (!poll) throw new NotFoundException('Poll not found');

    const totalVotes = poll._count.votes;

    const maxVotes = Math.max(...poll.options.map((o) => o._count.votes));

    const results = poll.options.map((option) => ({
      option: option.text,
      count: option._count.votes,
      percentage:
        totalVotes > 0
          ? ((option._count.votes / totalVotes) * 100).toFixed(2) + '%'
          : '0%',
      isWinning: totalVotes > 0 && option._count.votes === maxVotes,
    }));

    return {
      question: poll.question,
      totalVotes,
      results: results,
    };
  }
}
