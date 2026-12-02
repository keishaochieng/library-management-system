import { Type } from 'class-transformer';
import { IsDateString, IsInt, Min } from 'class-validator';

// Times are ISO 8601, e.g. "2026-12-05T10:00:00.000Z"
export class CreateBookingDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  spaceId: number;

  @IsDateString()
  startTime: string;

  @IsDateString()
  endTime: string;
}
