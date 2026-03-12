import { Module } from '@nestjs/common';
import { TimerController } from './timer.controller';

@Module({
  controllers: [TimerController],
})
export class TimerModule {}
