import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Creando roles...');

  const roles = [
    {
      name: 'ADMIN',
      description: 'Administrador del sistema',
    },
    {
      name: 'USER',
      description: 'Usuario estándar',
    },
    {
      name: 'PREMIUM',
      description: 'Usuario Premium',
    },
  ];

  for (const role of roles) {
    await prisma.role.upsert({
      where: {
        name: role.name,
      },
      update: {},
      create: role,
    });
  }

  console.log('Roles creados correctamente');

  console.log('Creando permisos...');

  const permissions = [
    {
      name: 'auth:login',
      description: 'Permite iniciar sesión',
      resource: 'auth',
      action: 'login',
    },
    {
      name: 'auth:register',
      description: 'Permite registrar usuarios',
      resource: 'auth',
      action: 'register',
    },
    {
      name: 'profile:read',
      description: 'Permite leer perfiles',
      resource: 'profile',
      action: 'read',
    },
    {
      name: 'profile:update',
      description: 'Permite actualizar perfiles',
      resource: 'profile',
      action: 'update',
    },
    {
      name: 'profile:create',
      description: 'Permite crear perfiles',
      resource: 'profile',
      action: 'create',
    },
    {
      name: 'profile:delete',
      description: 'Permite eliminar perfiles',
      resource: 'profile',
      action: 'delete',
    },
    {
      name: 'chat:create',
      description: 'Permite crear chats',
      resource: 'chat',
      action: 'create',
    },
    {
      name: 'chat:read',
      description: 'Permite ver chats',
      resource: 'chat',
      action: 'read',
    },
    {
      name: 'chat:delete',
      description: 'Permite eliminar chats',
      resource: 'chat',
      action: 'delete',
    },
    {
      name: 'message:create',
      description: 'Permite enviar mensajes',
      resource: 'message',
      action: 'create',
    },
    {
      name: 'message:read',
      description: 'Permite ver mensajes de un chat',
      resource: 'message',
      action: 'read',
    },
    {
      name: 'message:delete',
      description: 'Permite eliminar mensajes',
      resource: 'message',
      action: 'delete',
    },
    {
      name: 'subscription:update',
      description: 'Permite actualizar la suscripción',
      resource: 'subscription',
      action: 'update',
    },
    {
      name: 'admin:users',
      description: 'Administrar usuarios',
      resource: 'admin',
      action: 'users',
    },
    {
      name: 'media:create',
      description: 'Permite subir media a un perfil',
      resource: 'media',
      action: 'create',
    },
    {
      name: 'media:read',
      description: 'Permite ver media de un perfil',
      resource: 'media',
      action: 'read',
    },
    {
      name: 'media:update',
      description: 'Permite actualizar media',
      resource: 'media',
      action: 'update',
    },
    {
      name: 'media:delete',
      description: 'Permite eliminar media',
      resource: 'media',
      action: 'delete',
    },
    {
      name: 'location:create',
      description: 'Permite crear ubicación de un perfil',
      resource: 'location',
      action: 'create',
    },
    {
      name: 'location:read',
      description: 'Permite ver ubicación de un perfil',
      resource: 'location',
      action: 'read',
    },
    {
      name: 'location:update',
      description: 'Permite actualizar ubicación',
      resource: 'location',
      action: 'update',
    },
    {
      name: 'location:delete',
      description: 'Permite eliminar ubicación',
      resource: 'location',
      action: 'delete',
    },
    {
      name: 'like:create',
      description: 'Permite dar like a un perfil',
      resource: 'like',
      action: 'create',
    },
    {
      name: 'like:read',
      description: 'Permite ver likes enviados/recibidos',
      resource: 'like',
      action: 'read',
    },
    {
      name: 'like:delete',
      description: 'Permite eliminar un like',
      resource: 'like',
      action: 'delete',
    },
    {
      name: 'match:read',
      description: 'Permite ver matches',
      resource: 'match',
      action: 'read',
    },
    {
      name: 'match:delete',
      description: 'Permite eliminar un match',
      resource: 'match',
      action: 'delete',
    },
    {
      name: 'block:create',
      description: 'Permite bloquear un perfil',
      resource: 'block',
      action: 'create',
    },
    {
      name: 'block:read',
      description: 'Permite ver bloqueos de un perfil',
      resource: 'block',
      action: 'read',
    },
    {
      name: 'block:delete',
      description: 'Permite eliminar un bloqueo',
      resource: 'block',
      action: 'delete',
    },
  ];

  for (const permission of permissions) {
    await prisma.permission.upsert({
      where: {
        name: permission.name,
      },
      update: {},
      create: permission,
    });
  }

  console.log('Permisos creados correctamente');

  console.log('Asignando permisos a los roles...');

  const adminRole = await prisma.role.findUnique({
    where: { name: 'ADMIN' },
  });

  const userRole = await prisma.role.findUnique({
    where: { name: 'USER' },
  });

  const premiumRole = await prisma.role.findUnique({
    where: { name: 'PREMIUM' },
  });

  if (!adminRole || !userRole || !premiumRole) {
    throw new Error('No se encontraron todos los roles.');
  }

  const allPermissions = await prisma.permission.findMany();

  const userPermissions = allPermissions.filter((permission) =>
     [
      'auth:login',
      'auth:register',
      'profile:read',
      'profile:update',
      'profile:create',
      'profile:delete',
      'media:create',
      'media:read',
      'media:update',
      'media:delete',
      'location:create',
      'location:read',
      'location:update',
      'location:delete',
      'like:create',
      'like:read',
      'like:delete',
      'match:read',
      'match:delete',
      'block:create',
      'block:read',
      'block:delete',
      'chat:create',
      'chat:read',
      'chat:delete',
      'message:create',
      'message:read',
      'message:delete',
    ].includes(permission.name),
  );

  const premiumPermissions = allPermissions.filter((permission) =>
      [
      'auth:login',
      'auth:register',
      'profile:read',
      'profile:update',
      'profile:create',
      'profile:delete',
      'media:create',
      'media:read',
      'media:update',
      'media:delete',
      'location:create',
      'location:read',
      'location:update',
      'location:delete',
      'like:create',
      'like:read',
      'like:delete',
      'match:read',
      'match:delete',
      'block:create',
      'block:read',
      'block:delete',
      'chat:create',
      'chat:read',
      'chat:delete',
      'message:create',
      'message:read',
      'message:delete',
      'subscription:update',
    ].includes(permission.name),
  );

  for (const permission of userPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: userRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: userRole.id,
        permissionId: permission.id,
      },
    });
  }

  for (const permission of premiumPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: premiumRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: premiumRole.id,
        permissionId: permission.id,
      },
    });
  }

  for (const permission of allPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: adminRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: adminRole.id,
        permissionId: permission.id,
      },
    });
  }

  console.log('Permisos asignados correctamente');

}



main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });