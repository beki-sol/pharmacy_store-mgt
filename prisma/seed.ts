// prisma/seed.ts
import "dotenv/config";

async function main() {
  // Dynamically import after dotenv has been loaded
  const { prisma } = await import("../lib/prisma");
  const bcrypt = (await import("bcryptjs")).default;
  const { Role, TransferStatus } = await import("@prisma/client");

  console.log("🌱 Seeding database...");

  // Clean up
  await prisma.transferItem.deleteMany();
  await prisma.transfer.deleteMany();
  await prisma.drugBatch.deleteMany();
  await prisma.drug.deleteMany();
  await prisma.category.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.user.deleteMany();
  await prisma.store.deleteMany();

  // ── Stores ──────────────────────────────
  const storeA = await prisma.store.create({
    data: { name: "Central Pharmacy", address: "123 Main St" },
  });
  const storeB = await prisma.store.create({
    data: { name: "Branch Pharmacy", address: "456 Oak Ave" },
  });

  // ── Users (password: "password123") ──
  const hashedPw = await bcrypt.hash("password123", 10);
  await prisma.user.create({
    data: {
      email: "admin@pharmacy.com",
      password: hashedPw,
      name: "Super Admin",
      role: Role.SUPER_ADMIN,
    },
  });
  await prisma.user.create({
    data: {
      email: "manager@central.com",
      password: hashedPw,
      name: "Store Manager",
      role: Role.STORE_MANAGER,
      storeId: storeA.id,
    },
  });
  await prisma.user.create({
    data: {
      email: "pharmacist@central.com",
      password: hashedPw,
      name: "Pharmacist Alice",
      role: Role.PHARMACIST,
      storeId: storeA.id,
    },
  });

  // ── Categories ──────────────────────────
  const cat1 = await prisma.category.create({ data: { name: "Antibiotics" } });
  const cat2 = await prisma.category.create({ data: { name: "Pain Relief" } });
  const cat3 = await prisma.category.create({ data: { name: "Vitamins" } });
  const cat4 = await prisma.category.create({ data: { name: "Cardiovascular" } });

  // ── Suppliers ───────────────────────────
  const supp1 = await prisma.supplier.create({
    data: {
      name: "PharmaCorp",
      company: "PharmaCorp Inc.",
      contactPerson: "John Doe",
      email: "contact@pharmacorp.com",
      phone: "+123456789",
      address: "789 Industrial Park",
      taxId: "TX-001",
      paymentTerms: "Net 30",
      creditLimit: 5000.0,
    },
  });
  const supp2 = await prisma.supplier.create({
    data: {
      name: "MedSupply",
      company: "MedSupply Ltd.",
      contactPerson: "Jane Smith",
      email: "jane@medsupply.com",
      phone: "+987654321",
      address: "321 Health Blvd",
      taxId: "TX-002",
      paymentTerms: "Net 60",
      creditLimit: 10000.0,
    },
  });

  // ── Drugs ───────────────────────────────
  const drug1 = await prisma.drug.create({
    data: {
      name: "Amoxicillin",
      genericName: "Amoxicillin",
      brand: "Amoxil",
      categoryId: cat1.id,
      dosage: "500mg",
      unit: "capsule",
      price: 0.5,
      costPrice: 0.3,
      minStockLevel: 100,
      maxStockLevel: 1000,
      reorderPoint: 200,
      supplierId: supp1.id,
      barcode: "1234567890123",
      description: "Broad-spectrum antibiotic",
      storageCondition: "Room temperature",
    },
  });
  const drug2 = await prisma.drug.create({
    data: {
      name: "Paracetamol",
      genericName: "Acetaminophen",
      brand: "Tylenol",
      categoryId: cat2.id,
      dosage: "500mg",
      unit: "tablet",
      price: 0.1,
      costPrice: 0.05,
      minStockLevel: 200,
      maxStockLevel: 2000,
      reorderPoint: 500,
      supplierId: supp2.id,
      barcode: "1234567890124",
      description: "Pain reliever & fever reducer",
    },
  });

  // ── Batches (per store) ──
  const batch1 = await prisma.drugBatch.create({
    data: {
      drugId: drug1.id,
      batchNumber: "BATCH-A001",
      expiryDate: new Date("2026-06-30"),
      quantity: 500,
      remaining: 500,
      costPrice: 0.25,
      storeId: storeA.id,
    },
  });
  const batch2 = await prisma.drugBatch.create({
    data: {
      drugId: drug2.id,
      batchNumber: "BATCH-P001",
      expiryDate: new Date("2027-01-15"),
      quantity: 1000,
      remaining: 1000,
      costPrice: 0.04,
      storeId: storeA.id,
    },
  });
  const batch3 = await prisma.drugBatch.create({
    data: {
      drugId: drug1.id,
      batchNumber: "BATCH-A001",
      expiryDate: new Date("2026-06-30"),
      quantity: 300,
      remaining: 300,
      costPrice: 0.26,
      storeId: storeB.id,
    },
  });

  // ── Transfers ──
  await prisma.transfer.create({
    data: {
      fromStoreId: storeA.id,
      toStoreId: storeB.id,
      status: TransferStatus.PENDING,
      initiatedById: (await prisma.user.findUnique({ where: { email: "pharmacist@central.com" } }))!.id,
      notes: "Urgent stock movement",
      items: {
        create: [
          { batchId: batch1.id, quantity: 100 },
          { batchId: batch2.id, quantity: 200 },
        ],
      },
    },
  });

  await prisma.transfer.create({
    data: {
      fromStoreId: storeA.id,
      toStoreId: storeB.id,
      status: TransferStatus.APPROVED,
      initiatedById: (await prisma.user.findUnique({ where: { email: "manager@central.com" } }))!.id,
      approvedById: (await prisma.user.findUnique({ where: { email: "manager@central.com" } }))!.id,
      items: {
        create: [{ batchId: batch1.id, quantity: 50 }],
      },
    },
  });

  console.log("✅ Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    // We need to close the Prisma client gracefully (the dynamic import didn't return it directly)
    // But we can import again to disconnect, or just rely on process exit.
    const { prisma } = await import("../lib/prisma");
    await prisma.$disconnect();
  });