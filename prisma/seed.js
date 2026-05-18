const { PrismaClient } = require("@prisma/client")
const prisma = new PrismaClient()

async function main() {
  // 1. Create Services
  const s1 = await prisma.service.create({ data: { name: "Service 1" } })
  const s2 = await prisma.service.create({ data: { name: "Service 2" } })
  const s3 = await prisma.service.create({ data: { name: "Service 3" } })

  // 2. Create 8 Providers
  const providers = []
  for (let i = 1; i <= 8; i++) {
    const p = await prisma.provider.create({
      data: { name: `Provider ${i}`, monthlyQuota: 10, leadsReceived: 0 }
    })
    providers.push(p)
  }

  // 3. Mandatory Rules
  // Service 1 → Provider 1
  await prisma.mandatoryRule.create({ data: { serviceId: s1.id, providerId: providers[0].id } })
  // Service 2 → Provider 5
  await prisma.mandatoryRule.create({ data: { serviceId: s2.id, providerId: providers[4].id } })
  // Service 3 → Provider 1 AND Provider 4
  await prisma.mandatoryRule.create({ data: { serviceId: s3.id, providerId: providers[0].id } })
  await prisma.mandatoryRule.create({ data: { serviceId: s3.id, providerId: providers[3].id } })

  // 4. Allocation State (round-robin pools)
  // Service 1 pool → Providers 2, 3, 4
  const s1Pool = [providers[1], providers[2], providers[3]]
  for (let i = 0; i < s1Pool.length; i++) {
    await prisma.allocationState.create({
      data: { serviceId: s1.id, providerId: s1Pool[i].id, turnOrder: i }
    })
  }

  // Service 2 pool → Providers 6, 7, 8
  const s2Pool = [providers[5], providers[6], providers[7]]
  for (let i = 0; i < s2Pool.length; i++) {
    await prisma.allocationState.create({
      data: { serviceId: s2.id, providerId: s2Pool[i].id, turnOrder: i }
    })
  }

  // Service 3 pool → Providers 2, 3, 5, 6, 7, 8
  const s3Pool = [providers[1], providers[2], providers[4], providers[5], providers[6], providers[7]]
  for (let i = 0; i < s3Pool.length; i++) {
    await prisma.allocationState.create({
      data: { serviceId: s3.id, providerId: s3Pool[i].id, turnOrder: i }
    })
  }

  console.log("Seed complete!")
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())