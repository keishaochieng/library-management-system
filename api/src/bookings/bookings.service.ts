import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

const include = {
  space: true,
  user: { select: { id: true, name: true, email: true } },
};

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    const start = new Date(dto.startTime);
    const end = new Date(dto.endTime);

    if (end <= start) {
      throw new BadRequestException('End time must be after start time');
    }
    if (start <= new Date()) {
      throw new BadRequestException('Bookings must start in the future');
    }

    const space = await this.prisma.space.findUnique({ where: { id: dto.spaceId } });
    if (!space) throw new NotFoundException(`Space ${dto.spaceId} not found`);

    // Conflict check: an existing booking overlaps if it starts before we end
    // AND ends after we start.
    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        status: BookingStatus.CONFIRMED,
        startTime: { lt: end },
        endTime: { gt: start },
      },
    });
    if (conflict) {
      throw new ConflictException('This space is already booked for part of that time');
    }

    return this.prisma.booking.create({
      data: { userId, spaceId: dto.spaceId, startTime: start, endTime: end },
      include,
    });
  }

  listSpaces() {
    return this.prisma.space.findMany({ orderBy: { name: 'asc' } });
  }

  findMine(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include,
      orderBy: { startTime: 'asc' },
    });
  }

  // Librarian: every booking
  findAll() {
    return this.prisma.booking.findMany({ include, orderBy: { startTime: 'asc' } });
  }
}
