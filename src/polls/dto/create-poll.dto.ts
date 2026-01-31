import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { PollStatus } from 'generated/prisma/enums';

export class OptionDto {
  @IsString()
  @IsNotEmpty()
  text: string;
}

export class CreatePollDto {
  @IsString()
  @IsNotEmpty()
  question: string;

  @IsInt()
  @IsNotEmpty()
  createdById: number;

  @IsOptional()
  @IsEnum(PollStatus)
  status: PollStatus;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OptionDto)
  options: OptionDto[];
}
