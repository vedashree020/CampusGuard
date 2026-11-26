
const express = require("express");
const router = express.Router();
const prisma = require("../config/prisma");

const severityWeight = {
  LOW: 10,
  MEDIUM: 25,
  HIGH: 45,
  CRITICAL: 65,
};

const recipientTemplates = [
  { recipientName: "Dr. Ananya Rao", recipientRole: "Faculty" },
  { recipientName: "Prof. Kiran Kumar", recipientRole: "Faculty" },
  { recipientName: "Aarav Sharma", recipientRole: "Student" },
  { recipientName: "Diya Reddy", recipientRole: "Student" },
  { recipientName: "Rohan Kumar", recipientRole: "Student" },
  { recipientName: "Campus Administrator", recipientRole: "Administration" },
];

function categoryMatch(category) {
  const value = String(category || "").toLowerCase();

  if (value.includes("power")) return ["INFRASTRUCTURE", "CLASSROOM", "LABORATORY"];
  if (value.includes("network")) return ["INFRASTRUCTURE", "OTHER"];
  if (value.includes("lab")) return ["LABORATORY"];
  if (value.includes("water")) return ["HOSTEL", "INFRASTRUCTURE"];
  if (value.includes("transport")) return ["TRANSPORT"];
  if (value.includes("infrastructure")) return ["INFRASTRUCTURE", "CLASSROOM"];

  return ["OTHER", "INFRASTRUCTURE"];
}

function makeRecoveryActions(incident) {
  const category = incident.category.toLowerCase();

  if (category.includes("power")) {
    return [
      ["Shift affected classes to an available powered classroom.", 1],
      ["Move practical sessions to an unaffected laboratory.", 2],
      ["Notify faculty and students about revised schedules.", 3],
    ];
  }

  if (category.includes("network")) {
    return [
      ["Use an unaffected campus network connection if available.", 1],
      ["Move online examinations to an approved connected facility.", 2],
      ["Notify administration and placement teams.", 3],
    ];
  }

  if (category.includes("lab")) {
    return [
      ["Move the practical session to another suitable laboratory.", 1],
      ["Reschedule the practical if equipment is unavailable.", 2],
      ["Notify the laboratory coordinator and affected students.", 3],
    ];
  }

  if (category.includes("water")) {
    return [
      ["Inspect alternate water supply facilities.", 1],
      ["Arrange temporary water supply for affected residents.", 2],
      ["Notify hostel administration and students.", 3],
    ];
  }

  if (category.includes("transport")) {
    return [
      ["Assign an available replacement vehicle.", 1],
      ["Adjust pickup schedules for affected routes.", 2],
      ["Notify affected students and transport coordinators.", 3],
    ];
  }

  return [
    ["Restrict access to the affected area.", 1],
    ["Relocate activities to an unaffected suitable building.", 2],
    ["Request an infrastructure safety inspection.", 3],
  ];
}

async function traceDependencies(resourceId) {
  if (!resourceId) return [];

  const visited = new Set([resourceId]);
  const queue = [{ id: resourceId, level: 0 }];
  const impacts = [];

  while (queue.length) {
    const current = queue.shift();

    const links = await prisma.dependency.findMany({
      where: { sourceId: current.id },
      include: { target: true },
    });

    for (const link of links) {
      if (visited.has(link.targetId)) continue;

      visited.add(link.targetId);

      const impact = {
        id: link.target.id,
        name: link.target.name,
        type: link.target.type,
        status: link.target.status,
        level: current.level === 0 ? "Direct" : "Indirect",
        depth: current.level + 1,
        reason: link.description || "Connected through an institutional dependency",
      };

      impacts.push(impact);
      queue.push({ id: link.targetId, level: current.level + 1 });
    }
  }

  return impacts;
}

async function detectScheduleConflicts(resourceIds, incidentResourceId) {
  const unavailableIds = [...new Set([
    ...resourceIds,
    ...(incidentResourceId ? [incidentResourceId] : []),
  ])];

  if (!unavailableIds.length) return [];

  const schedules = await prisma.campusSchedule.findMany({
    where: {
      resourceId: { in: unavailableIds },
      status: "SCHEDULED",
    },
    include: { resource: true },
    orderBy: { startTime: "asc" },
  });

  return schedules.map((schedule) => ({
    title: `Scheduled activity affected: ${schedule.title}`,
    description: `${schedule.title} uses ${schedule.resource?.name || "an affected resource"} during ${schedule.startTime.toISOString()} – ${schedule.endTime.toISOString()}.`,
    affectedResource: schedule.resource?.name || "Unknown resource",
    rule: "UNAVAILABLE_RESOURCE",
    severity: "HIGH",
    scheduleId: schedule.id,
  }));
}

function calculateHealthScore(severity, impacts, conflicts) {
  const penalty =
    (severityWeight[severity] || 25) +
    impacts.length * 3 +
    conflicts.length * 4;

  return Math.max(0, Math.min(100, 100 - penalty));
}

async function createAnalysis(incident) {
  const impacts = await traceDependencies(incident.resourceId);

  const resourceIds = impacts.map((item) => item.id);

  const conflicts = await detectScheduleConflicts(
    resourceIds,
    incident.resourceId
  );

  const recoveryOptions = makeRecoveryActions(incident).map(
    ([title, priority]) => ({
      title,
      description: title,
      score: Math.max(20, 100 - priority * 15),
      feasible: true,
      constraints: [
        "Administrator approval required",
        "Verify resource availability before execution",
        "Confirm timetable and safety requirements",
      ],
    })
  );

  const affectedDomains = [
    ...new Set(impacts.map((item) => item.type)),
  ];

  const healthScore = calculateHealthScore(
    incident.severity,
    impacts,
    conflicts
  );

  return {
    summary: `${impacts.length} connected resources and ${conflicts.length} scheduled activities identified for review.`,
    impacts,
    conflicts,
    recoveryOptions,
    affectedDomains,
    riskScore: 100 - healthScore,
    healthScore,
  };
}

// HEALTH
router.get("/health", async (req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.json({
      server: "online",
      database: "connected",
      project: "CampusGuard",
    });
  } catch (error) {
    next(error);
  }
});

// DASHBOARD
router.get("/dashboard/summary", async (req, res, next) => {
  try {
    const [
      resources,
      incidents,
      notifications,
      schedules,
      recoveryActions,
    ] = await Promise.all([
      prisma.campusResource.findMany(),
      prisma.incident.findMany(),
      prisma.notification.findMany(),
      prisma.campusSchedule.findMany(),
      prisma.recoveryAction.findMany(),
    ]);

    const unavailable = resources.filter(
      (item) => item.status !== "ACTIVE"
    ).length;

    res.json({
      totalResources: resources.length,
      operationalResources: resources.length - unavailable,
      unavailableResources: unavailable,
      totalIncidents: incidents.length,
      openIncidents: incidents.filter((item) => item.status !== "RESOLVED").length,
      totalNotifications: notifications.length,
      unreadNotifications: notifications.filter((item) => item.status === "UNREAD").length,
      acknowledgedNotifications: notifications.filter((item) => item.status === "ACKNOWLEDGED").length,
      totalSchedules: schedules.length,
      pendingRecoveryActions: recoveryActions.filter((item) => item.status === "PROPOSED").length,
    });
  } catch (error) {
    next(error);
  }
});

// RESOURCES
router.get("/resources", async (req, res, next) => {
  try {
    const resources = await prisma.campusResource.findMany({
      include: { department: true },
      orderBy: { name: "asc" },
    });

    res.json(resources);
  } catch (error) {
    next(error);
  }
});

router.post("/resources", async (req, res, next) => {
  try {
    const { name, type, building, capacity, departmentId } = req.body;

    if (!name || !type) {
      return res.status(400).json({ error: "Resource name and type are required." });
    }

    const resource = await prisma.campusResource.create({
      data: { name, type, building, capacity, departmentId },
    });

    res.status(201).json(resource);
  } catch (error) {
    next(error);
  }
});

router.patch("/resources/:id/status", async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!["ACTIVE", "UNAVAILABLE", "MAINTENANCE"].includes(status)) {
      return res.status(400).json({ error: "Invalid resource status." });
    }

    const resource = await prisma.campusResource.update({
      where: { id: req.params.id },
      data: { status },
    });

    res.json(resource);
  } catch (error) {
    next(error);
  }
});

// DEPENDENCIES
router.get("/dependencies", async (req, res, next) => {
  try {
    const dependencies = await prisma.dependency.findMany({
      include: { source: true, target: true },
      orderBy: { createdAt: "asc" },
    });

    res.json(dependencies);
  } catch (error) {
    next(error);
  }
});

router.post("/dependencies", async (req, res, next) => {
  try {
    const { sourceId, targetId, description } = req.body;

    if (!sourceId || !targetId || sourceId === targetId) {
      return res.status(400).json({ error: "Valid source and target resources are required." });
    }

    const dependency = await prisma.dependency.create({
      data: { sourceId, targetId, description },
      include: { source: true, target: true },
    });

    res.status(201).json(dependency);
  } catch (error) {
    next(error);
  }
});

// INCIDENTS
router.get("/incidents", async (req, res, next) => {
  try {
    const incidents = await prisma.incident.findMany({
      include: {
        resource: true,
        notifications: true,
        recoveryActions: true,
        simulations: true,
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(incidents);
  } catch (error) {
    next(error);
  }
});

router.post("/incidents", async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      severity = "MEDIUM",
      location,
      resourceId,
    } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        error: "Title, description and category are required.",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const incident = await tx.incident.create({
        data: {
          title,
          description,
          category,
          severity,
          location,
          resourceId: resourceId || null,
        },
      });

      if (resourceId) {
        await tx.campusResource.update({
          where: { id: resourceId },
          data: { status: "UNAVAILABLE" },
        });
      }

      const recipients = recipientTemplates.map((recipient) => ({
        ...recipient,
        message: `${title}: ${description}. Please follow instructions from campus administration.`,
        incidentId: incident.id,
      }));

      await tx.notification.createMany({ data: recipients });

      const actions = makeRecoveryActions(incident).map(
        ([actionTitle, priority]) => ({
          title: actionTitle,
          description: actionTitle,
          priority,
          incidentId: incident.id,
        })
      );

      await tx.recoveryAction.createMany({ data: actions });

      return tx.incident.findUnique({
        where: { id: incident.id },
        include: {
          resource: true,
          notifications: true,
          recoveryActions: true,
        },
      });
    });

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

router.patch("/incidents/:id/resolve", async (req, res, next) => {
  try {
    const incident = await prisma.incident.update({
      where: { id: req.params.id },
      data: { status: "RESOLVED" },
      include: { resource: true },
    });

    if (incident.resourceId) {
      await prisma.campusResource.update({
        where: { id: incident.resourceId },
        data: { status: "ACTIVE" },
      });
    }

    res.json(incident);
  } catch (error) {
    next(error);
  }
});

// SIMULATION
router.post("/incidents/:id/simulate", async (req, res, next) => {
  try {
    const incident = await prisma.incident.findUnique({
      where: { id: req.params.id },
    });

    if (!incident) {
      return res.status(404).json({ error: "Incident not found." });
    }

    const analysis = await createAnalysis(incident);

    const simulation = await prisma.simulation.create({
      data: {
        incidentId: incident.id,
        summary: analysis.summary,
        affectedCount: analysis.impacts.length,
        healthScore: analysis.healthScore,
        result: analysis,
      },
    });

    res.status(201).json({
      ...analysis,
      simulationId: simulation.id,
      createdAt: simulation.createdAt,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/incidents/:id/simulations", async (req, res, next) => {
  try {
    const simulations = await prisma.simulation.findMany({
      where: { incidentId: req.params.id },
      orderBy: { createdAt: "desc" },
    });

    res.json(simulations);
  } catch (error) {
    next(error);
  }
});

// SCHEDULES
router.get("/schedules", async (req, res, next) => {
  try {
    const schedules = await prisma.campusSchedule.findMany({
      include: { resource: true },
      orderBy: { startTime: "asc" },
    });

    res.json(schedules);
  } catch (error) {
    next(error);
  }
});

router.post("/schedules", async (req, res, next) => {
  try {
    const {
      title,
      type,
      startTime,
      endTime,
      resourceId,
      facultyName,
      studentGroup,
      location,
    } = req.body;

    if (!title || !type || !startTime || !endTime) {
      return res.status(400).json({ error: "Title, type and schedule times are required." });
    }

    if (new Date(endTime) <= new Date(startTime)) {
      return res.status(400).json({ error: "End time must be after start time." });
    }

    const schedule = await prisma.campusSchedule.create({
      data: {
        title,
        type,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        resourceId: resourceId || null,
        facultyName,
        studentGroup,
        location,
      },
      include: { resource: true },
    });

    res.status(201).json(schedule);
  } catch (error) {
    next(error);
  }
});

// CONFLICTS
router.get("/conflicts", async (req, res, next) => {
  try {
    const schedules = await prisma.campusSchedule.findMany({
      where: { status: "SCHEDULED" },
      include: { resource: true },
      orderBy: { startTime: "asc" },
    });

    const conflicts = [];

    for (let i = 0; i < schedules.length; i++) {
      const a = schedules[i];

      if (a.resource && a.resource.status !== "ACTIVE") {
        conflicts.push({
          title: `Unavailable resource: ${a.title}`,
          description: `${a.resource.name} is ${a.resource.status}.`,
          severity: "HIGH",
          rule: "RESOURCE_UNAVAILABLE",
        });
      }

      for (let j = i + 1; j < schedules.length; j++) {
        const b = schedules[j];

        const overlaps =
          a.startTime < b.endTime &&
          b.startTime < a.endTime;

        if (!overlaps) continue;

        const sameResource =
          a.resourceId && a.resourceId === b.resourceId;

        const sameFaculty =
          a.facultyName &&
          b.facultyName &&
          a.facultyName.toLowerCase() === b.facultyName.toLowerCase();

        const sameGroup =
          a.studentGroup &&
          b.studentGroup &&
          a.studentGroup.toLowerCase() === b.studentGroup.toLowerCase();

        if (sameResource || sameFaculty || sameGroup) {
          conflicts.push({
            title: "Overlapping schedule conflict",
            description: `${a.title} overlaps with ${b.title}.`,
            severity: "MEDIUM",
            rule: sameResource
              ? "RESOURCE_DOUBLE_BOOKING"
              : sameFaculty
                ? "FACULTY_DOUBLE_BOOKING"
                : "STUDENT_GROUP_DOUBLE_BOOKING",
          });
        }
      }
    }

    res.json(conflicts);
  } catch (error) {
    next(error);
  }
});

// NOTIFICATIONS
router.get("/notifications", async (req, res, next) => {
  try {
    const notifications = await prisma.notification.findMany({
      include: { incident: true },
      orderBy: { createdAt: "desc" },
    });

    res.json(notifications);
  } catch (error) {
    next(error);
  }
});

router.patch("/notifications/:id/read", async (req, res, next) => {
  try {
    const notification = await prisma.notification.update({
      where: { id: req.params.id },
      data: {},
    });

    res.json(notification);
  } catch (error) {
    next(error);
  }
});

router.patch("/notifications/:id/acknowledge", async (req, res, next) => {
  try {
    const notification = await prisma.notification.update({
      where: { id: req.params.id },
      data: { status: "ACKNOWLEDGED" },
    });

    res.json(notification);
  } catch (error) {
    next(error);
  }
});

// RECOVERY ACTIONS
router.get("/recovery-actions", async (req, res, next) => {
  try {
    const actions = await prisma.recoveryAction.findMany({
      include: { incident: true },
      orderBy: [{ priority: "asc" }, { createdAt: "desc" }],
    });

    res.json(actions);
  } catch (error) {
    next(error);
  }
});

router.patch("/recovery-actions/:id/status", async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!["APPROVED", "COMPLETED", "REJECTED"].includes(status)) {
      return res.status(400).json({ error: "Invalid recovery status." });
    }

    const action = await prisma.recoveryAction.update({
      where: { id: req.params.id },
      data: { status },
    });

    res.json(action);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
