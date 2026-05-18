const prisma = require("@/lib/prisma")
const { notifyClients } = require("@/app/api/sse/route")

async function allocateLead(leadId, serviceId) {
  await prisma.$transaction(async (tx) => {
    // Step 1 — Get mandatory providers for this service
    const mandatoryRules = await tx.mandatoryRule.findMany({
      where: { serviceId },
    })

    const mandatoryProviderIds = mandatoryRules.map((r) => r.providerId)

    // Step 2 — Check mandatory providers have quota
    const mandatoryProviders = await tx.provider.findMany({
      where: {
        id: { in: mandatoryProviderIds },
        monthlyQuota: { gt: 0 },
      },
    })

    const assignedProviderIds = mandatoryProviders.map((p) => p.id)

    // Step 3 — How many more slots needed?
    const remainingSlots = 3 - assignedProviderIds.length

    // Step 4 — Get round-robin pool ordered by turnOrder
    const pool = await tx.allocationState.findMany({
      where: { serviceId },
      orderBy: { turnOrder: "asc" },
      include: { provider: true },
    })

    // Step 5 — Pick providers from pool (skip if quota full or already assigned)
    const pickedFromPool = []
    for (const entry of pool) {
      if (pickedFromPool.length >= remainingSlots) break
      if (
        entry.provider.monthlyQuota > 0 &&
        !assignedProviderIds.includes(entry.providerId)
      ) {
        pickedFromPool.push(entry.providerId)
      }
    }

    // Step 6 — Rotate: reorder pool, picked go to end
    const notPicked = pool
      .filter((e) => !pickedFromPool.includes(e.providerId))
      .map((e) => e.id)
    const picked = pool
      .filter((e) => pickedFromPool.includes(e.providerId))
      .map((e) => e.id)

    const newOrder = [...notPicked, ...picked]

    // Single updateMany per new index using Promise.all
    await Promise.all(
      newOrder.map((id, index) =>
        tx.allocationState.update({
          where: { id },
          data: { turnOrder: index },
        })
      )
    )

    // Step 7 — Combine all assigned providers
    const allAssigned = [...assignedProviderIds, ...pickedFromPool]

    // Step 8 — Insert LeadAssignment rows
    await tx.leadAssignment.createMany({
      data: allAssigned.map((providerId) => ({
        leadId,
        providerId,
      })),
    })

    // Step 9 — Decrement quota and increment leadsReceived
    await tx.provider.updateMany({
      where: { id: { in: allAssigned } },
      data: {
        monthlyQuota: { decrement: 1 },
        leadsReceived: { increment: 1 },
      },
    })
  }, {
    timeout: 15000 // 15 seconds timeout
  })
  notifyClients()
}

module.exports = { allocateLead }