import { BorrowStatus } from '@prisma/client';
import { IsDateString, IsEnum, IsOptional } from 'class-validator';

export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus)
  status: BorrowStatus;

  // Optional: when the book came back (defaults to now). Handy for testing late fines.
  @IsOptional()
  @IsDateString()
  returnedAt?: string;
}
