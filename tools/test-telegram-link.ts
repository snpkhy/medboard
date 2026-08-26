import Redis from 'ioredis';
import { PrismaClient } from '@prisma/client';

async function main() {
  const redis = new Redis('redis://localhost:6379');
  const prisma = new PrismaClient();

  try {
    let user = await prisma.user.findFirst();
    
    if (!user) {
      console.log('👷 База даних порожня. Створюємо тестового користувача...');
      user = await prisma.user.create({
        data: {
          email: 'test-telegram@medboard.local',
          role: 'DOCTOR',
          firstName: 'John',
          lastName: 'Doe',
        }
      });
    }

    const testToken = 'my_test_token_123';

    // Зберігаємо токен у Redis
    await redis.set(`telegram_link:${testToken}`, user.id, 'EX', 3600); // діє 1 годину

    console.log(`✅ Токен успішно створено для користувача: ${user.firstName} ${user.lastName} (ID: ${user.id})`);
    console.log(`\nТепер ви можете протестувати бота!`);
    console.log(`Відкрийте Telegram і надішліть боту команду:\n`);
    console.log(`👉 /start ${testToken}`);
  } catch (err) {
    console.error('Помилка:', err);
  } finally {
    await prisma.$disconnect();
    redis.quit();
  }
}

main();
