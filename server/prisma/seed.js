
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  await prisma.notification.deleteMany();
  await prisma.recoveryAction.deleteMany();
  await prisma.simulation.deleteMany();
  await prisma.incident.deleteMany();
  await prisma.campusSchedule.deleteMany();
  await prisma.dependency.deleteMany();
  await prisma.campusResource.deleteMany();
  await prisma.department.deleteMany();

  const departments = {};

  for (const [name, code] of [
    ["Computer Science", "CSE"],
    ["Electronics", "ECE"],
    ["Administration", "ADMIN"],
    ["Campus Operations", "OPS"],
  ]) {
    departments[code] = await prisma.department.create({
      data: { name, code },
    });
  }

  const resourceDefinitions = [
    ["Power Supply - Block A", "INFRASTRUCTURE", "Academic Block A", 0, "OPS"],
    ["Academic Block A", "CLASSROOM", "Academic Block A", 500, "ADMIN"],
    ["Classroom A1", "CLASSROOM", "Academic Block A", 60, "CSE"],
    ["Classroom A2", "CLASSROOM", "Academic Block A", 60, "CSE"],
    ["Computer Laboratory", "LABORATORY", "Academic Block A", 40, "CSE"],
    ["Faculty Team CSE", "FACULTY", "Academic Block A", 30, "CSE"],
    ["Student Group CSE-A", "STUDENT", "Academic Block A", 60, "CSE"],
    ["Examination Hall", "EXAMINATION", "Academic Block B", 200, "ADMIN"],
    ["Campus Network", "INFRASTRUCTURE", "Main Campus", 0, "OPS"],
    ["Campus Transport Vehicle 01", "TRANSPORT", "Transport Yard", 40, "OPS"],
    ["Hostel Water Supply", "HOSTEL", "Hostel Block", 300, "OPS"],
    ["Placement Centre", "OTHER", "Academic Block C", 100, "ADMIN"],
    ["Main Auditorium", "EVENT", "Main Campus", 500, "ADMIN"],
    ["Electrical Maintenance Team", "INFRASTRUCTURE", "Maintenance Block", 10, "OPS"],
  ];

  const resources = {};

  for (const [name, type, building, capacity, departmentCode] of resourceDefinitions) {
    resources[name] = await prisma.campusResource.create({
      data: {
        name,
        type,
        building,
        capacity,
        departmentId: departments[departmentCode].id,
      },
    });
  }

  const links = [
    ["Power Supply - Block A", "Academic Block A", "Supplies electrical power"],
    ["Academic Block A", "Classroom A1", "Contains classroom"],
    ["Academic Block A", "Classroom A2", "Contains classroom"],
    ["Academic Block A", "Computer Laboratory", "Contains laboratory"],
    ["Power Supply - Block A", "Computer Laboratory", "Powers laboratory equipment"],
    ["Classroom A1", "Student Group CSE-A", "Hosts student lectures"],
    ["Classroom A2", "Faculty Team CSE", "Used for faculty teaching"],
    ["Campus Network", "Examination Hall", "Supports online examinations"],
    ["Campus Network", "Placement Centre", "Supports placement services"],
    ["Campus Transport Vehicle 01", "Student Group CSE-A", "Transports students"],
    ["Hostel Water Supply", "Student Group CSE-A", "Supports hostel residents"],
    ["Electrical Maintenance Team", "Power Supply - Block A", "Maintains electrical supply"],
    ["Main Auditorium", "Student Group CSE-A", "Hosts campus events"],
  ];

  for (const [source, target, description] of links) {
    await prisma.dependency.create({
      data: {
        sourceId: resources[source].id,
        targetId: resources[target].id,
        description,
      },
    });
  }

  const now = new Date();
  const later = (hours) => new Date(now.getTime() + hours * 60 * 60 * 1000);

  await prisma.campusSchedule.createMany({
    data: [
      {
        title: "CSE-A Lecture",
        type: "CLASS",
        startTime: later(2),
        endTime: later(3),
        resourceId: resources["Classroom A1"].id,
        facultyName: "Dr. Ananya Rao",
        studentGroup: "CSE-A",
        location: "Academic Block A",
      },
      {
        title: "Java Practical",
        type: "LAB",
        startTime: later(2),
        endTime: later(4),
        resourceId: resources["Computer Laboratory"].id,
        facultyName: "Prof. Kiran Kumar",
        studentGroup: "CSE-A",
        location: "Academic Block A",
      },
      {
        title: "Internal Assessment",
        type: "EXAMINATION",
        startTime: later(5),
        endTime: later(7),
        resourceId: resources["Examination Hall"].id,
        studentGroup: "CSE-B",
        location: "Academic Block B",
      },
      {
        title: "Placement Training",
        type: "PLACEMENT",
        startTime: later(8),
        endTime: later(10),
        resourceId: resources["Placement Centre"].id,
        studentGroup: "CSE-A",
        location: "Academic Block C",
      },
    ],
  });

  console.log("CampusGuard demo data inserted.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
