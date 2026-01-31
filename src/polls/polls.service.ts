import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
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
      orderBy: { createdAt: 'desc' },
      include: {
        options: {
          include: {
            _count: {
              select: { votes: true },
            },
          },
        },
      },
    });
  }

  async findOne(id: number) {
    return this.prisma.poll.findUnique({
      where: { id, isDeleted: false },
      include: {
        options: {
          include: {
            _count: {
              select: {
                votes: true,
              },
            },
          },
        },
      },
    });
  }

  async update(id: number, updatePollDto: UpdatePollDto, userId: number) {
    const poll = await this.prisma.poll.findUnique({ where: { id } });
    if (!poll) throw new NotFoundException(`Poll with ID ${id} Not Found`);

    if (poll.createdById !== userId)
      throw new ForbiddenException(' Unauthorized');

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
    const poll = await this.prisma.poll.findUnique({
      where: { id },
    });

    if (!poll) throw new NotFoundException(`Poll with Id ${id} Not Found`);

    if (poll.createdById !== userId)
      throw new ForbiddenException(
        'You are not authorized to delete this poll',
      );

    return this.prisma.poll.update({
      where: { id },
      data: {
        isDeleted: true,
      },
    });
  }

  async getPollReport(id: number) {
    const poll = await this.prisma.poll.findUnique({
      where: { id, isDeleted: false },
      include: {
        _count: {
          select: {
            votes: true,
          },
        },
        options: {
          include: {
            _count: {
              select: {
                votes: true,
              },
            },
          },
        },
      },
    });

    if (!poll) throw new NotFoundException(`Poll with Id ${id} Not Found`);

    const totalVote = poll._count.votes;
    const maxVotes = Math.max(...poll.options.map((o) => o._count.votes));

    const result = poll.options.map((Option) => ({
      option: Option.text,
      count: Option._count.votes,
      percentage:
        totalVote > 0 ? (Option._count.votes / totalVote) * 100 : '0%',
      isWinning: totalVote > 0 && Option._count.votes === maxVotes,
    }));

    return {
      question: poll.question,
      totalVote,
      result: result,
    };
  }
}
