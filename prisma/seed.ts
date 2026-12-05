// Fills the database with test data. Run it with: npx prisma db seed
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { topics } from "../data/topics";
import { problems } from "../data/problems";

const prisma = new PrismaClient();

// a date N days from today
function daysFromNow(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(0, 0, 0, 0);
  return date;
}

async function main() {
  console.log("Clearing old data...");
  await prisma.solved.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.problem.deleteMany();
  await prisma.company.deleteMany();
  await prisma.topic.deleteMany();
  await prisma.user.deleteMany();

  console.log("Creating users...");
  const admin = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@test.com",
      password: await bcrypt.hash("Admin@123", 10),
      role: "ADMIN",
    },
  });
  const user = await prisma.user.create({
    data: {
      name: "Ali Khan",
      email: "user@test.com",
      password: await bcrypt.hash("User@123", 10),
      role: "USER",
    },
  });
  const user2 = await prisma.user.create({
    data: {
      name: "Sara Ahmed",
      email: "user2@test.com",
      password: await bcrypt.hash("User@123", 10),
      role: "USER",
    },
  });
  const interviewer = await prisma.user.create({
    data: {
      name: "Hamza Interviewer",
      email: "interviewer@test.com",
      password: await bcrypt.hash("Interviewer@123", 10),
      role: "INTERVIEWER",
    },
  });

  console.log("Creating topics...");
  // slug -> database id, so problems can link to their topic
  const topicIds: { [slug: string]: string } = {};
  for (const topic of topics) {
    const created = await prisma.topic.create({
      data: { slug: topic.slug, name: topic.name, description: topic.description, icon: topic.icon },
    });
    topicIds[topic.slug] = created.id;
  }

  console.log("Creating companies...");
  const companyNames = new Set<string>();
  for (const problem of problems) {
    for (const company of problem.companies) companyNames.add(company);
  }
  for (const name of companyNames) {
    await prisma.company.create({ data: { name } });
  }

  console.log("Creating problems...");
  // slug -> database id, used for the solved list below
  const problemIds: { [slug: string]: string } = {};
  for (const problem of problems) {
    const created = await prisma.problem.create({
      data: {
        slug: problem.id,
        title: problem.title,
        difficulty: problem.difficulty,
        summary: problem.summary,
        description: problem.description,
        examples: problem.examples,
        constraints: problem.constraints,
        hints: problem.hints,
        estimatedMinutes: problem.estimatedMinutes,
        topic: { connect: { id: topicIds[problem.topic] } },
        companies: { connect: problem.companies.map((name) => ({ name })) },
      },
    });
    problemIds[problem.id] = created.id;
  }

  console.log("Marking some problems as solved...");
  const userSolved = ["two-sum", "valid-anagram", "valid-parentheses", "climbing-stairs", "binary-search"];
  for (const slug of userSolved) {
    await prisma.solved.create({ data: { userId: user.id, problemId: problemIds[slug] } });
  }
  const user2Solved = ["two-sum", "reverse-linked-list", "max-depth-binary-tree"];
  for (const slug of user2Solved) {
    await prisma.solved.create({ data: { userId: user2.id, problemId: problemIds[slug] } });
  }

  console.log("Creating mock interview bookings...");
  await prisma.booking.createMany({
    data: [
      {
        userId: user.id,
        topicId: topicIds["arrays"],
        date: daysFromNow(3),
        timeSlot: "10:00 AM",
        level: "Beginner",
        notes: "I want to practise explaining two pointer solutions.",
        status: "CONFIRMED",
        interviewerId: interviewer.id,
      },
      {
        userId: user.id,
        topicId: topicIds["dynamic-programming"],
        date: daysFromNow(7),
        timeSlot: "3:00 PM",
        level: "Intermediate",
        notes: "",
        status: "PENDING",
      },
      {
        userId: user.id,
        topicId: topicIds["strings"],
        date: daysFromNow(-5),
        timeSlot: "12:00 PM",
        level: "Beginner",
        notes: "First mock interview.",
        status: "COMPLETED",
        interviewerId: interviewer.id,
        feedback: "Good communication. Practise edge cases more.",
      },
      {
        userId: user2.id,
        topicId: topicIds["graphs"],
        date: daysFromNow(4),
        timeSlot: "6:00 PM",
        level: "Advanced",
        notes: "Focus on BFS and topological sort.",
        status: "CONFIRMED",
        interviewerId: interviewer.id,
      },
      {
        userId: user2.id,
        topicId: topicIds["trees"],
        date: daysFromNow(10),
        timeSlot: "10:00 AM",
        level: "Intermediate",
        notes: "",
        status: "PENDING",
      },
      {
        userId: user2.id,
        topicId: topicIds["binary-search"],
        date: daysFromNow(-2),
        timeSlot: "12:00 PM",
        level: "Beginner",
        notes: "",
        status: "CANCELLED",
      },
    ],
  });

  console.log("Done!");
  console.log(`Users: admin ${admin.email}, ${user.email}, ${user2.email}, ${interviewer.email}`);
  console.log(`Topics: ${topics.length}, problems: ${problems.length}, companies: ${companyNames.size}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
