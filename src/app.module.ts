import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PollsModule } from './polls/polls.module';
import { PrismaModule } from './prisma/prisma.module';
import { VotesModule } from './votes/votes.module';

@Module({
  imports: [PrismaModule, PollsModule, VotesModule, AuthModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
