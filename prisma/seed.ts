import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const sampleOrders = [
  ["PT-1001", "Asha Menon", "asha.menon@example.com", "POLICE_CERT", "SUBMITTED", "2026-12-24"],
  ["PT-1002", "Daniel Okoro", "daniel.okoro@example.com", "APOSTILLE", "DOCS_PENDING", "2026-12-31"],
  ["PT-1003", "Mei Tanaka", "mei.tanaka@example.com", "FINGERPRINT", "RECEIVED", "2027-01-07"],
  ["PT-1004", "Lucas Pereira", "lucas.pereira@example.com", "POLICE_CERT", "ON_HOLD", "2027-01-04"],
  ["PT-1005", "Sara Haddad", "sara.haddad@example.com", "APOSTILLE", "DELIVERED", "2026-12-21"],
  ["PT-1006", "Tom Becker", "tom.becker@example.com", "POLICE_CERT", "SUBMITTED", "2027-01-02"],
  ["PT-1007", "Priya Nair", "priya.nair@example.com", "FINGERPRINT", "RECEIVED", "2027-01-08"],
  ["PT-1008", "Priya Nair", "priya.nair@example.com", "FINGERPRINT", "RECEIVED", "2027-01-08"],
  ["PT-1009", "Owen Clarke", "owen.clarke@example.com", "POLICE_CERT", "ON_HOLD", "2026-12-23"],
  ["PT-1010", "Elif Kaya", "elif.kaya@example.com", "APOSTILLE", "ISSUED", "2026-12-30"],
  ["PT-1011", "Noah Fischer", "noah.fischer@example.com", "POLICE_CERT", "RECEIVED", "2027-01-08"],
  ["PT-1012", "Grace Mwangi", "grace.mwangi@example.com", "FINGERPRINT", "DOCS_PENDING", "2027-01-05"]
] as const;

async function main() {
  for (const [reference, customerName, email, service, stage, date] of sampleOrders) {
    await prisma.order.upsert({
      where: { reference },
      update: {},
      create: {
        reference,
        customerName,
        email,
        service,
        stage,
        receivedOn: new Date(`${date}T00:00:00.000Z`),
        stageSince: new Date(`${date}T00:00:00.000Z`),
        history: {
          create: {
            action: "ORDER_CREATED",
            toStage: stage,
            actor: "System",
            reason: "Initial sample order"
          }
        }
      }
    });
  }
  console.log(`Successfully seeded ${sampleOrders.length} orders.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => prisma.$disconnect());
