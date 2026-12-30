import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPasswordHash = await bcrypt.hash('Admin@123456', 12);
  const userPasswordHash = await bcrypt.hash('Password123', 12);

  await prisma.user.upsert({
    where: { email: 'admin@vgym.com' },
    update: {},
    create: {
      firstName: 'VGym',
      lastName: 'Admin',
      email: 'admin@vgym.com',
      passwordHash: adminPasswordHash,
      phone: '+1234567899',
      role: 'ADMIN',
      membershipType: 'premium',
    },
  });

  await prisma.user.upsert({
    where: { email: 'vgym@example.com' },
    update: {},
    create: {
      firstName: 'John',
      lastName: 'Doe',
      email: 'vgym@example.com',
      passwordHash: userPasswordHash,
      phone: '+1234567890',
      role: 'USER',
      membershipType: 'premium',
    },
  });

  const services = [
    {
      title: 'DUMBBELL',
      slug: 'dumbbell',
      description: 'The dumbbell, a type of free weight, is a piece of equipment used in weight training.',
      category: 'Free Weights',
      price: 2499.0,
      imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTzScI7l_9CBILyYhLrK_W3eUas1mSlMSo1WA&s',
      stock: 25,
    },
    {
      title: 'LINEAR LEG PRESS',
      slug: 'linear-leg-press',
      description: 'Leg presses are effective at building leg strength, with smooth guided linear motion.',
      category: 'Machines',
      price: 45000.0,
      imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRQckNFo4K_wL3tfmmyqOnjUGM-tFrjdlOy5A&usqp=CAU',
      stock: 5,
    },
    {
      title: 'BICEP CURL BENCH',
      slug: 'bicep-curl-bench',
      description: 'On this bicep curl bench, you sit on a seat with your upper arms rested on a slanted surface.',
      category: 'Benches',
      price: 12500.0,
      imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRkaUpxTjNn4ALADS-vRHmL46kKzkp84GYjqN7-cSzxkil8q0yUfiPPQKAgtxP77HdRml4&usqp=CAU',
      stock: 10,
    },
    {
      title: 'BARBELL',
      slug: 'barbell',
      description: 'A barbell is a piece of exercise equipment used in weight training and bodybuilding.',
      category: 'Free Weights',
      price: 5999.0,
      imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9_eAS_eWI5Hzw5MW-tM6aaYKXDPcVzIJclw&usqp=CAU',
      stock: 18,
    },
    {
      title: 'KETTLEBELL',
      slug: 'kettlebell',
      description: 'In weight training, a kettlebell is a cast-iron or cast-steel ball with a handle attached to the top.',
      category: 'Free Weights',
      price: 1999.0,
      imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRyMjEhCNJHGYj75oWY4-z6xAJ5WmZ3IhF-YA&usqp=CAU',
      stock: 30,
    },
    {
      title: 'STABILITY BALL',
      slug: 'stability-ball',
      description: 'An exercise ball constructed of soft elastic for core strength and balance training.',
      category: 'Accessories',
      price: 999.0,
      imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSzVZxa8d_BTxSIxQ3SmAklBt8FoxQqVvEgJA&s',
      stock: 40,
    },
    {
      title: 'TREADMILLS',
      slug: 'treadmills',
      description: 'Treadmills provide outstanding cardiovascular exercises with incline and heart-rate tracking.',
      category: 'Cardio',
      price: 55000.0,
      imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRkMYY99ayvBvZfhKEBQuq6FdOLgnJuJX4D0A&s',
      stock: 8,
    },
    {
      title: 'CHEST PRESS MACHINE',
      slug: 'chest-press-machine',
      description: 'This machine involves sitting upright and pushing a controlled resistance load.',
      category: 'Machines',
      price: 38000.0,
      imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQiwPdZ8c6ZE3LhaPMISamdR5I1Apt2seCLEw&usqp=CAU',
      stock: 6,
    },
  ];

  for (const svc of services) {
    await prisma.gymService.upsert({
      where: { slug: svc.slug },
      update: {},
      create: svc,
    });
  }

  const existingTrainers = await prisma.trainer.count();
  if (existingTrainers === 0) {
    await prisma.trainer.createMany({
      data: [
        {
          name: 'Sarah Johnson',
          specialty: 'Strength Training',
          experienceYears: 5,
          hourlyRate: 75.0,
          rating: 4.8,
          availabilityJson: JSON.stringify(['monday', 'wednesday', 'friday']),
        },
        {
          name: 'Mike Chen',
          specialty: 'Cardio & HIIT',
          experienceYears: 3,
          hourlyRate: 65.0,
          rating: 4.6,
          availabilityJson: JSON.stringify(['tuesday', 'thursday', 'saturday']),
        },
        {
          name: 'Emma Davis',
          specialty: 'Yoga & Flexibility',
          experienceYears: 7,
          hourlyRate: 80.0,
          rating: 4.9,
          availabilityJson: JSON.stringify(['monday', 'tuesday', 'thursday', 'friday']),
        },
      ],
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
