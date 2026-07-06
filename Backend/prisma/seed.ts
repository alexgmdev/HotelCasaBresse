import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const PERMISSIONS = [
  { key: 'dashboard:read', label: 'Ver dashboard general', group: 'Dashboard' },
  { key: 'rooms:read', label: 'Ver habitaciones', group: 'Habitaciones' },
  { key: 'rooms:write', label: 'Crear y editar habitaciones', group: 'Habitaciones' },
  { key: 'rooms:delete', label: 'Eliminar habitaciones', group: 'Habitaciones' },
  { key: 'rooms:images', label: 'Gestionar imágenes', group: 'Habitaciones' },
  { key: 'rate-plans:read', label: 'Ver planes tarifarios', group: 'Habitaciones' },
  { key: 'rate-plans:write', label: 'Gestionar planes tarifarios', group: 'Habitaciones' },
  { key: 'reservations:read', label: 'Ver reservas', group: 'Reservas' },
  { key: 'reservations:write', label: 'Crear y editar reservas', group: 'Reservas' },
  { key: 'reservations:cancel', label: 'Cancelar reservas', group: 'Reservas' },
  { key: 'reservations:status', label: 'Cambiar estado de reservas', group: 'Reservas' },
  { key: 'availability:read', label: 'Ver disponibilidad', group: 'Disponibilidad' },
  { key: 'availability:write', label: 'Gestionar disponibilidad', group: 'Disponibilidad' },
  { key: 'offers:read', label: 'Ver ofertas', group: 'Ofertas' },
  { key: 'offers:write', label: 'Crear y editar ofertas', group: 'Ofertas' },
  { key: 'coupons:read', label: 'Ver cupones', group: 'Ofertas' },
  { key: 'coupons:write', label: 'Crear y editar cupones', group: 'Ofertas' },
  { key: 'payments:read', label: 'Ver pagos', group: 'Finanzas' },
  { key: 'tax-config:write', label: 'Configurar impuestos', group: 'Finanzas' },
  { key: 'staff:read', label: 'Ver perfiles de staff', group: 'Staff' },
  { key: 'staff:write', label: 'Crear y editar staff', group: 'Staff' },
  { key: 'contact:read', label: 'Ver mensajes de contacto', group: 'Contenido' },
  { key: 'gallery:write', label: 'Gestionar galería', group: 'Contenido' },
  { key: 'config:read', label: 'Ver configuración general', group: 'Configuración' },
  { key: 'config:write', label: 'Editar configuración general', group: 'Configuración' },
];

async function seedPermissions() {
  for (const perm of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { key: perm.key },
      update: { label: perm.label, group: perm.group },
      create: perm,
    });
  }
}

async function seedTaxConfig() {
  const taxes = [
    { key: 'IVA_CO', label: 'IVA Colombia (19%)', rate: 0.19, appliesTo: 'COLOMBIAN' },
    { key: 'IVA_FOREIGN', label: 'Exento turista extranjero', rate: 0.0, appliesTo: 'FOREIGN' },
  ];

  for (const tax of taxes) {
    await prisma.taxConfig.upsert({
      where: { key: tax.key },
      update: {},
      create: tax,
    });
  }
}

async function seedSuperAdmin() {
  const email = 'admin@hotelcasabresse.com';
  const passwordHash = await bcrypt.hash('Admin123*', 12);

  await prisma.user.upsert({
    where: { email },
    update: {
      isSuperAdmin: true,
      staffProfileId: null,
    },
    create: {
      email,
      passwordHash,
      firstName: 'Admin',
      lastName: 'Principal',
      isSuperAdmin: true,
      isActive: true,
    },
  });
}

async function main() {
  await seedPermissions();
  await seedTaxConfig();
  await seedSuperAdmin();
}

main()
  .catch(async (e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });