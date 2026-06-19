import bcrypt from "bcryptjs";
import { FarmType, PlotPurpose, PrismaClient, Role, SensorType } from "@prisma/client";

const prisma = new PrismaClient();

async function seed() {
  const passwordHash = await bcrypt.hash("HarvestWise@123", 10);

  const owner = await prisma.user.upsert({
    where: { email: "owner@harvestwise.local" },
    update: {
      fullName: "HarvestWise Owner",
      passwordHash,
      globalRole: Role.OWNER
    },
    create: {
      email: "owner@harvestwise.local",
      fullName: "HarvestWise Owner",
      passwordHash,
      globalRole: Role.OWNER
    }
  });

  const farm = await prisma.farm.upsert({
    where: {
      ownerId_name: {
        ownerId: owner.id,
        name: "Demo Farm"
      }
    },
    update: {
      latitude: 6.5244,
      longitude: 3.3792,
      farmType: FarmType.MIXED,
      locationName: "Lagos Demo Zone",
      sizeHectares: 12.5
    },
    create: {
      ownerId: owner.id,
      name: "Demo Farm",
      latitude: 6.5244,
      longitude: 3.3792,
      farmType: FarmType.MIXED,
      locationName: "Lagos Demo Zone",
      sizeHectares: 12.5
    }
  });

  await prisma.farmMembership.upsert({
    where: {
      farmId_userId: {
        farmId: farm.id,
        userId: owner.id
      }
    },
    update: { role: Role.OWNER },
    create: {
      farmId: farm.id,
      userId: owner.id,
      role: Role.OWNER
    }
  });

  let plot = await prisma.plot.findFirst({
    where: {
      farmId: farm.id,
      name: "North Plot"
    }
  });

  if (!plot) {
    plot = await prisma.plot.create({
      data: {
        farmId: farm.id,
        name: "North Plot",
        purpose: PlotPurpose.CROP,
        areaHectares: 3.2
      }
    });
  }

  const greenhouse = await prisma.greenhouse.findFirst({
    where: {
      farmId: farm.id,
      name: "Greenhouse A"
    }
  });

  const greenhouseRecord =
    greenhouse ??
    (await prisma.greenhouse.create({
      data: {
        farmId: farm.id,
        plotId: plot.id,
        name: "Greenhouse A",
        sizeSqm: 420
      }
    }));

  const sensor = await prisma.sensor.findFirst({
    where: { deviceIdentifier: "demo-soil-001" }
  });

  if (!sensor) {
    await prisma.sensor.create({
      data: {
        farmId: farm.id,
        plotId: plot.id,
        greenhouseId: greenhouseRecord.id,
        sensorType: SensorType.SOIL_MOISTURE,
        name: "North Plot Soil Sensor",
        deviceIdentifier: "demo-soil-001",
        unit: "%"
      }
    });
  }

  console.log("HarvestWise seed complete.");
  console.log("Demo login email: owner@harvestwise.local");
  console.log("Demo login password: HarvestWise@123");
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
