import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';

@Controller('borrow-requests')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BorrowRequestsController {
  constructor(private readonly service: BorrowRequestsService) {}

  // Any logged-in user: POST /borrow-requests  { "bookIds": [1, 2] }
  @Post()
  create(@Req() req: { user: { id: number } }, @Body() dto: CreateBorrowRequestDto) {
    return this.service.create(req.user.id, dto);
  }

  // Any logged-in user: their own requests
  @Get('mine')
  findMine(@Req() req: { user: { id: number } }) {
    return this.service.findMine(req.user.id);
  }

  // Librarian: GET /borrow-requests?status=PENDING
  @Get()
  @Roles(Role.LIBRARIAN)
  findAll(@Query('status') status?: string) {
    return this.service.findAll(status);
  }

  // Librarian: PATCH /borrow-requests/1  { "status": "APPROVED" }
  @Patch(':id')
  @Roles(Role.LIBRARIAN)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBorrowRequestDto) {
    return this.service.update(id, dto);
  }
}
