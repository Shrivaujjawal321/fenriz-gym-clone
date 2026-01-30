import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // Create admin user
  const hashedPassword = await bcrypt.hash('Admin123!', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@fenriz-gym.com' },
    update: {},
    create: {
      email: 'admin@fenriz-gym.com',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
    },
  });
  console.log('Created admin user:', admin.email);

  // Create staff user
  const staffPassword = await bcrypt.hash('Staff123!', 12);
  const staff = await prisma.user.upsert({
    where: { email: 'staff@fenriz-gym.com' },
    update: {},
    create: {
      email: 'staff@fenriz-gym.com',
      password: staffPassword,
      firstName: 'Staff',
      lastName: 'Member',
      role: 'STAFF',
    },
  });
  console.log('Created staff user:', staff.email);

  // Create membership plans (matching Fenriz pricing)
  const plans = [
    {
      name: 'FENRIZ S',
      description: 'Perfect for beginners exploring martial arts',
      durationMonths: 12,
      price: 69,
      coursesPerMonth: 4,
      features: ['4 Courses / month', 'Unlimited Independent Training*', 'Seminar Discounts'],
      isBestSeller: false,
    },
    {
      name: 'FENRIZ M',
      description: 'Our most popular plan for dedicated practitioners',
      durationMonths: 12,
      price: 89,
      coursesPerMonth: 8,
      features: ['8 Courses / month', 'Unlimited Independent Training*', 'Seminar Discounts'],
      isBestSeller: true,
    },
    {
      name: 'FENRIZ L',
      description: 'For serious athletes seeking more training',
      durationMonths: 12,
      price: 109,
      coursesPerMonth: 12,
      features: ['12 Courses / month', 'Unlimited Independent Training*', 'Seminar Discounts'],
      isBestSeller: false,
    },
    {
      name: 'FENRIZ FLAT',
      description: 'Unlimited access for the dedicated fighter',
      durationMonths: 12,
      price: 129,
      coursesPerMonth: null, // unlimited
      features: ['Unlimited Courses', 'Unlimited Independent Training*', 'Seminar Discounts', 'Priority Event Registration'],
      isBestSeller: false,
    },
    {
      name: '10x Card Monthly',
      description: 'Flexible 10 session card valid for 1 month',
      durationMonths: 1,
      price: 125,
      coursesPerMonth: 10,
      features: ['10 Sessions', 'Valid for 1 month', 'No commitment'],
      isBestSeller: false,
    },
    {
      name: '10x Card Yearly',
      description: 'Flexible 10 session card valid for 12 months',
      durationMonths: 12,
      price: 200,
      coursesPerMonth: 10,
      features: ['10 Sessions', 'Valid for 12 months', 'Best value flexible option'],
      isBestSeller: false,
    },
  ];

  for (const plan of plans) {
    await prisma.membershipPlan.upsert({
      where: { name: plan.name },
      update: plan,
      create: plan,
    });
  }
  console.log(`Created ${plans.length} membership plans`);

  // Create trainers (matching Fenriz team)
  const trainers = [
    {
      firstName: 'Ulf',
      lastName: 'Trainer',
      email: 'ulf@fenriz-gym.com',
      phone: '+49 30 12345601',
      specialties: ['MMA', 'Wrestling', 'Grappling'],
      rank: 'Head Coach',
      bio: 'Ulf has been teaching martial arts since 1995. He was 3x German and 8x Berlin champion in freefighting and took 3rd place at the worlds in 2003.',
      profileImage: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65a555e04c99e4145af26d49_Fenriz_Trainer_Ulf.webp',
      hireDate: new Date('2010-01-01'),
    },
    {
      firstName: 'Stanislav',
      lastName: 'Stas',
      email: 'stas@fenriz-gym.com',
      phone: '+49 30 12345602',
      specialties: ['Muay Thai', 'K1', 'Kickboxing'],
      rank: 'World Champion',
      bio: 'The Ukrainian-born professional fighter holds several Muay Thai and kickboxing titles, including world, two-time European and five-time Ukrainian champion.',
      profileImage: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65a556ac44a01ca1478e0405_Fenriz_Trainer_Stas.webp',
      hireDate: new Date('2012-06-01'),
    },
    {
      firstName: 'Luciano',
      lastName: 'Boxing',
      email: 'luciano@fenriz-gym.com',
      phone: '+49 30 12345603',
      specialties: ['Boxing'],
      rank: '1st Bundesliga',
      bio: 'Luciano started his boxing career at the age of six, inspired and trained by his father, himself a former professional boxer.',
      profileImage: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65a55722575504bd288831cd_Fenriz_Trainer_Luciano.webp',
      hireDate: new Date('2014-03-01'),
    },
    {
      firstName: 'Sylvia',
      lastName: 'MMA',
      email: 'sylvia@fenriz-gym.com',
      phone: '+49 30 12345604',
      specialties: ['MMA', 'Wrestling', 'BJJ'],
      rank: 'Brown Belt',
      rankImage: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65a5469472699f73e6a5bd22_BELT-BROWN-00%20Stripes.webp',
      bio: 'Sylvia is an experienced competitor with numerous appearances in the cage and on the mat. Professional MMA fighter.',
      profileImage: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65a555edb386b9a66bdfba46_Fenriz_Trainer_Sylvia.webp',
      hireDate: new Date('2015-09-01'),
    },
    {
      firstName: 'Felipe',
      lastName: 'BJJ',
      email: 'felipe@fenriz-gym.com',
      phone: '+49 30 12345605',
      specialties: ['BJJ', 'Grappling'],
      rank: 'Black Belt 2nd Degree',
      rankImage: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65a5461a5f45f6ee5ce2d7c0_BELT-BLACK-02%20Stripes.webp',
      bio: 'A 2nd Degree Black Belt bringing high-level Brazilian Jiu-Jitsu instruction to Fenriz Gym.',
      profileImage: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/66a26ca0df61e963788fac2d_Fenriz_Trainer_Portraits_5451_Felipe%20(1).webp',
      hireDate: new Date('2016-01-01'),
    },
    {
      firstName: 'Jesse-Bjorn',
      lastName: 'MT',
      email: 'jesse@fenriz-gym.com',
      phone: '+49 30 12345606',
      specialties: ['Muay Thai', 'MMA'],
      rank: 'Professional Fighter',
      bio: 'Jesse is known as a technical and creative Muay Thai and MMA fighter, with a high fight IQ.',
      profileImage: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65a557342983e61774387bd7_Fenriz_Trainer_Bjo%CC%88rn.webp',
      hireDate: new Date('2017-04-01'),
    },
  ];

  for (const trainer of trainers) {
    await prisma.trainer.upsert({
      where: { email: trainer.email },
      update: trainer,
      create: trainer,
    });
  }
  console.log(`Created ${trainers.length} trainers`);

  // Create some sample members
  const members = [
    {
      memberNumber: 'FG-1001',
      firstName: 'Max',
      lastName: 'Mustermann',
      email: 'max@example.com',
      phone: '+49 151 12345678',
      dateOfBirth: new Date('1990-05-15'),
      gender: 'MALE' as const,
      address: 'Musterstrasse 123',
      city: 'Berlin',
      postalCode: '10969',
      status: 'ACTIVE' as const,
    },
    {
      memberNumber: 'FG-1002',
      firstName: 'Anna',
      lastName: 'Schmidt',
      email: 'anna@example.com',
      phone: '+49 151 23456789',
      dateOfBirth: new Date('1995-08-22'),
      gender: 'FEMALE' as const,
      address: 'Hauptstrasse 45',
      city: 'Berlin',
      postalCode: '10178',
      status: 'ACTIVE' as const,
    },
    {
      memberNumber: 'FG-1003',
      firstName: 'Thomas',
      lastName: 'Mueller',
      email: 'thomas@example.com',
      phone: '+49 151 34567890',
      dateOfBirth: new Date('1988-12-01'),
      gender: 'MALE' as const,
      address: 'Friedrichstrasse 78',
      city: 'Berlin',
      postalCode: '10117',
      status: 'ACTIVE' as const,
    },
    {
      memberNumber: 'FG-1004',
      firstName: 'Sophie',
      lastName: 'Weber',
      email: 'sophie@example.com',
      phone: '+49 151 45678901',
      dateOfBirth: new Date('1992-03-10'),
      gender: 'FEMALE' as const,
      address: 'Alexanderplatz 12',
      city: 'Berlin',
      postalCode: '10178',
      status: 'EXPIRED' as const,
    },
    {
      memberNumber: 'FG-1005',
      firstName: 'Felix',
      lastName: 'Becker',
      email: 'felix@example.com',
      phone: '+49 151 56789012',
      dateOfBirth: new Date('1985-07-28'),
      gender: 'MALE' as const,
      address: 'Potsdamer Platz 5',
      city: 'Berlin',
      postalCode: '10785',
      status: 'ACTIVE' as const,
    },
  ];

  for (const member of members) {
    await prisma.member.upsert({
      where: { email: member.email },
      update: member,
      create: member,
    });
  }
  console.log(`Created ${members.length} sample members`);

  // Get the plans for creating memberships
  const fenrizM = await prisma.membershipPlan.findFirst({ where: { name: 'FENRIZ M' } });
  const fenrizL = await prisma.membershipPlan.findFirst({ where: { name: 'FENRIZ L' } });
  const fenrizFlat = await prisma.membershipPlan.findFirst({ where: { name: 'FENRIZ FLAT' } });

  if (fenrizM && fenrizL && fenrizFlat) {
    const membersCreated = await prisma.member.findMany();

    // Create memberships for active members
    const now = new Date();
    const in3Months = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
    const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const lastMonth = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Max - active membership
    await prisma.membershipHistory.create({
      data: {
        memberId: membersCreated[0].id,
        planId: fenrizM.id,
        startDate: lastMonth,
        endDate: in3Months,
        price: fenrizM.price,
        status: 'ACTIVE',
      },
    });

    // Anna - expiring soon
    await prisma.membershipHistory.create({
      data: {
        memberId: membersCreated[1].id,
        planId: fenrizL.id,
        startDate: new Date(now.getTime() - 350 * 24 * 60 * 60 * 1000),
        endDate: in7Days,
        price: fenrizL.price,
        status: 'ACTIVE',
      },
    });

    // Thomas - active membership
    await prisma.membershipHistory.create({
      data: {
        memberId: membersCreated[2].id,
        planId: fenrizFlat.id,
        startDate: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000),
        endDate: new Date(now.getTime() + 300 * 24 * 60 * 60 * 1000),
        price: fenrizFlat.price,
        status: 'ACTIVE',
      },
    });

    // Felix - active membership
    await prisma.membershipHistory.create({
      data: {
        memberId: membersCreated[4].id,
        planId: fenrizM.id,
        startDate: new Date(now.getTime() - 120 * 24 * 60 * 60 * 1000),
        endDate: new Date(now.getTime() + 240 * 24 * 60 * 60 * 1000),
        price: fenrizM.price,
        status: 'ACTIVE',
      },
    });

    console.log('Created sample memberships');

    // Create some payments
    await prisma.payment.createMany({
      data: [
        {
          memberId: membersCreated[0].id,
          amount: fenrizM.price,
          paymentMethod: 'CARD',
          status: 'COMPLETED',
          paymentDate: lastMonth,
        },
        {
          memberId: membersCreated[1].id,
          amount: fenrizL.price,
          paymentMethod: 'SEPA',
          status: 'COMPLETED',
          paymentDate: new Date(now.getTime() - 350 * 24 * 60 * 60 * 1000),
        },
        {
          memberId: membersCreated[2].id,
          amount: fenrizFlat.price,
          paymentMethod: 'BANK_TRANSFER',
          status: 'COMPLETED',
          paymentDate: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000),
        },
      ],
    });

    console.log('Created sample payments');
  }

  // Create staff members
  await prisma.staff.upsert({
    where: { email: 'reception@fenriz-gym.com' },
    update: {},
    create: {
      firstName: 'Maria',
      lastName: 'Gonzalez',
      email: 'reception@fenriz-gym.com',
      phone: '+49 30 12345600',
      position: 'Receptionist',
      department: 'Front Desk',
      hireDate: new Date('2018-03-15'),
    },
  });

  await prisma.staff.upsert({
    where: { email: 'manager@fenriz-gym.com' },
    update: {},
    create: {
      firstName: 'Klaus',
      lastName: 'Richter',
      email: 'manager@fenriz-gym.com',
      phone: '+49 30 12345610',
      position: 'Gym Manager',
      department: 'Management',
      hireDate: new Date('2015-01-01'),
    },
  });

  console.log('Created staff members');

  console.log('Seed completed successfully!');
  console.log('\nTest credentials:');
  console.log('Admin: admin@fenriz-gym.com / Admin123!');
  console.log('Staff: staff@fenriz-gym.com / Staff123!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
