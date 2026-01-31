import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { PollsModule } from './polls/polls.module';
import { VotesModule } from './votes/votes.module';

@Module({
  imports: [PrismaModule, AuthModule, PollsModule, VotesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
