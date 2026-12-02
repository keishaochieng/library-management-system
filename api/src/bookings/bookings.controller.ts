import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BookingsController {
  constructor(private readonly service: BookingsService) {}

  // Any logged-in user: POST /bookings { spaceId, startTime, endTime }
  @Post()
  create(@Req() req: { user: { id: number } }, @Body() dto: CreateBookingDto) {
    return this.service.create(req.user.id, dto);
  }

  // Any logged-in user: the spaces they can book
  @Get('spaces')
  listSpaces() {
    return this.service.listSpaces();
  }

  // Any logged-in user: their own bookings
  @Get('mine')
  findMine(@Req() req: { user: { id: number } }) {
    return this.service.findMine(req.user.id);
  }

  // Librarian: all bookings
  @Get()
  @Roles(Role.LIBRARIAN)
  findAll() {
    return this.service.findAll();
  }
}
