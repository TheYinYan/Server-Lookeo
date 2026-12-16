import bcrypt from "bcrypt";
import { env } from "../src/config/env.js";
import { prisma } from "../src/config/db.js";

try {
  const passwordHash = await bcrypt.hash("LookeoTest2026!", env.BCRYPT_ROUNDS);

  const user = await prisma.user.upsert({
    where: {
      email: "test@lookeo.com",
    },
    update: {
      name: "Usuario Lookeo",
      passwordHash,
    },
    create: {
      email: "test@lookeo.com",
      name: "Usuario Lookeo",
      passwordHash,
    },
  });
  console.log("Usuario de prueba creado/actualizado: ", user.email);

  await prisma.item.deleteMany({
    where: { userId: user.id },
  });

  const itemsDePrueba = [
    {
      type: "Camisa",
      category: "Parte superior",
      color: ["Blanco"],
      season: ["Verano"],
      style: ["Casual"],
      imgUrl: [
        "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500",
      ],
      notes: "Oxford de algodón. Corte regular y fácil de combinar.",
    },
    {
      type: "Pantalón",
      category: "Parte inferior",
      color: ["Azul"],
      season: ["Invierno"],
      style: ["Formal"],
      imgUrl: [
        "https://images.unsplash.com/photo-1542272604-787c3835535d?w=500",
      ],
      notes: "Vaqueros rectos, perfectos para el día a día.",
    },
    {
      type: "Zapatos",
      category: "Calzado",
      color: ["Negro"],
      season: ["Otoño"],
      style: ["Casual"],
      imgUrl: [
        "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500",
      ],
      notes: "Sneakers de piel. Muy cómodos.",
    },
    {
      type: "Abrigo",
      category: "Complementos",
      color: ["Marrón"],
      season: ["Invierno"],
      style: ["Formal"],
      imgUrl: [
        "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=500",
      ],
      notes: "Abrigo largo de lana. Elegante para ocasiones especiales.",
    },
  ];

  await prisma.item.createMany({
    data: itemsDePrueba.map((item) => ({
      ...item,
      userId: user.id,
    })),
  });

  console.log(`Se han creado ${itemsDePrueba.length} prendas de prueba.`);
} catch (error) {
  console.error("Error al ejecutar el seed: ", error);
  process.exit(1);
} finally {
  await prisma.$disconnect();
}
