import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const spaces: [name: string, capacity: number][] = [
  ['Study Room A', 4],
  ['Study Room B', 6],
  ['Quiet Zone', 10],
  ['Computer Lab', 20],
  ['Meeting Room', 8],
];

async function main() {
  for (const [name, capacity] of spaces) {
    await prisma.space.upsert({
      where: { name },
      update: { capacity },
      create: { name, capacity },
    });
  }
  console.log(`Seeded ${spaces.length} spaces`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
