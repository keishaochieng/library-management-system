import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

const LOAN_DAYS = 14;
const FINE_RATE_PER_DAY = 10;

// Which status changes are allowed
const NEXT_STATUS: Record<BorrowStatus, BorrowStatus[]> = {
  PENDING: [BorrowStatus.APPROVED, BorrowStatus.REJECTED],
  APPROVED: [BorrowStatus.RETURNED],
  REJECTED: [],
  RETURNED: [],
};

const include = {
  book: { select: { id: true, title: true, author: true } },
  user: { select: { id: true, name: true, email: true } },
};

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  // Creates one request per book in the reading list
  async create(userId: number, dto: CreateBorrowRequestDto) {
    const books = await this.prisma.book.findMany({
      where: { id: { in: dto.bookIds } },
      select: { id: true },
    });
    const found = new Set(books.map((b) => b.id));
    const missing = dto.bookIds.filter((id) => !found.has(id));
    if (missing.length > 0) {
      throw new NotFoundException(`Book(s) not found: ${missing.join(', ')}`);
    }

    const open = await this.prisma.borrowRequest.findMany({
      where: {
        userId,
        bookId: { in: dto.bookIds },
        status: { in: [BorrowStatus.PENDING, BorrowStatus.APPROVED] },
      },
      select: { bookId: true },
    });
    if (open.length > 0) {
      const ids = open.map((r) => r.bookId).join(', ');
      throw new ConflictException(`You already have an open request for book(s): ${ids}`);
    }

    return this.prisma.$transaction(
      dto.bookIds.map((bookId) =>
        this.prisma.borrowRequest.create({ data: { userId, bookId }, include }),
      ),
    );
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include,
      orderBy: { requestedAt: 'desc' },
    });
  }

  // Librarian: list every request, optionally filtered by status
  findAll(status?: string) {
    if (status && !(status in BorrowStatus)) {
      throw new BadRequestException(
        `status must be one of: ${Object.keys(BorrowStatus).join(', ')}`,
      );
    }
    return this.prisma.borrowRequest.findMany({
      where: status ? { status: status as BorrowStatus } : undefined,
      include,
      orderBy: { requestedAt: 'desc' },
    });
  }

  // Librarian: approve, reject or mark as returned (fine is calculated on return)
  async update(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
      include: { book: true },
    });
    if (!request) throw new NotFoundException(`Borrow request ${id} not found`);

    if (!NEXT_STATUS[request.status].includes(dto.status)) {
      throw new BadRequestException(
        `Cannot change a ${request.status} request to ${dto.status}`,
      );
    }

    if (dto.status === BorrowStatus.REJECTED) {
      return this.prisma.borrowRequest.update({
        where: { id },
        data: { status: BorrowStatus.REJECTED },
        include,
      });
    }

    if (dto.status === BorrowStatus.APPROVED) {
      if (request.book.copiesAvailable < 1) {
        throw new ConflictException('No copies of this book are available');
      }
      const dueDate = new Date(Date.now() + LOAN_DAYS * 24 * 60 * 60 * 1000);
      const [, updated] = await this.prisma.$transaction([
        this.prisma.book.update({
          where: { id: request.bookId },
          data: { copiesAvailable: { decrement: 1 } },
        }),
        this.prisma.borrowRequest.update({
          where: { id },
          data: { status: BorrowStatus.APPROVED, dueDate },
          include,
        }),
      ]);
      return updated;
    }

    // RETURNED
    const returnedAt = dto.returnedAt ? new Date(dto.returnedAt) : new Date();
    const fineAmount = calculateFine(
      request.dueDate ?? returnedAt,
      returnedAt,
      FINE_RATE_PER_DAY,
    );
    const [, updated] = await this.prisma.$transaction([
      this.prisma.book.update({
        where: { id: request.bookId },
        data: { copiesAvailable: { increment: 1 } },
      }),
      this.prisma.borrowRequest.update({
        where: { id },
        data: { status: BorrowStatus.RETURNED, returnedAt, fineAmount },
        include,
      }),
    ]);
    return updated;
  }
}
