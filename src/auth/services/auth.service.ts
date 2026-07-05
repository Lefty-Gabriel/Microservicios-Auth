import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { LoginDto } from '../dto/login.dto';
import { RegisterDto } from '../dto/register.dto';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { RefreshTokenDto } from '../dto/refresh-token.dto';
import { Prisma } from '@prisma/client';
import { PermissionsDto } from '../dto/permissions.dto';


type UserWithRelations = Prisma.UserGetPayload<{
  include: {
    subscription: true;
    roles: {
      include: {
        role: {
          include: {
            permissions: {
              include: {
                permission: true;
              };
            };
          };
        };
      };
    };
  };
}>;

@Injectable()


export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  private generateToken(userId: string, email: string) {
  return this.jwtService.sign({
    sub: userId,
    email,
  });
}
  
async login(dto: LoginDto) {

  const user = await this.prisma.user.findUnique({
  where: {
    email: dto.email,
  },
  include: {
    subscription: true,
    roles: {
      include: {
        role: {
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
          },
        },
      },
    },
  },
});

  if (!user) {
    return {
      message: 'Usuario no encontrado',
    };
  }

  const passwordOk = await bcrypt.compare(
    dto.password,
    user.password,
  );

  if (!passwordOk) {
    return {
      message: 'Contraseña incorrecta',
    };
  }

  const accessToken = this.generateToken(
    user.id,
    user.email,
  );

  const refreshToken = this.generateRefreshToken(
  user.id,
  user.email,
);

await this.prisma.user.update({
  where: {
    id: user.id,
  },
  data: {
    refreshToken,
    lastLogin: new Date(),
  },
});

const updatedUser = await this.prisma.user.findUnique({
  where: {
    id: user.id,
  },
  include: {
    subscription: true,
    roles: {
      include: {
        role: {
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
          },
        },
      },
    },
  },
});

if (!updatedUser) {
  throw new Error('No se pudo recuperar el usuario después del login.');
}

return {
  message: 'Login correcto',
  accessToken,
  refreshToken,
  user: this.buildUserResponse(updatedUser),
};

}

  async register(dto: RegisterDto) {

console.log('1. Verificando usuario existente');

  const existingUser = await this.prisma.user.findUnique({
    where: {
      email: dto.email,
    },
  });

console.log('2. Usuario existente:', existingUser);

  if (existingUser) {
    return {
      message: 'El usuario ya existe',
    };
  }

  const hashedPassword = await bcrypt.hash(dto.password, 10);

  const user = await this.prisma.user.create({
    data: {
      email: dto.email,
      password: hashedPassword,
      phone: dto.phone,

      subscription: {
        create: {
          plan: 'FREE',
          messageLimit: 20,
        },
      },
    },
    include: {
      subscription: true,
    },
  });

  const userRole = await this.prisma.role.findUnique({
  where: {
    name: 'USER',
  },
});

console.log('5. Rol encontrado:', userRole);

if (!userRole) {
  throw new Error('El rol USER no existe');
}

console.log(userRole);

await this.prisma.userRole.create({
  data: {
    userId: user.id,
    roleId: userRole.id,
  },
});

console.log('6. UserRole creado');

const completeUser = await this.prisma.user.findUnique({
  where: {
    id: user.id,
  },
  include: {
    subscription: true,
    roles: {
      include: {
        role: true,
      },
    },
  },
});

  return {
    message: 'Usuario creado',
    user: completeUser,
  };
  }

  profile(user: any) {
  return {
    message: 'Perfil obtenido correctamente',
    user,
  };
}

async permissions(dto: PermissionsDto) {

  const user = await this.prisma.user.findUnique({
    where: {
      id: dto.userId,
    },
    include: {
      subscription: true,
      roles: {
        include: {
          role: {
            include: {
              permissions: {
                include: {
                  permission: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!user) {
    return {
      message: 'Usuario no encontrado',
    };
  }

  return {
    roles: this.getRoles(user),
    permissions: this.getPermissions(user),
  };
}

validateToken(token: string) {
  try {
    const payload = this.jwtService.verify(token);

    return {
      valid: true,
      user: {
        userId: payload.sub,
        email: payload.email,
      },
    };
  } catch {
    return {
      valid: false,
      user: null,
    };
  }
}

async refresh(dto: RefreshTokenDto) {

  const payload = this.jwtService.verify(dto.refreshToken);

  const user = await this.prisma.user.findUnique({
    where: {
      id: payload.sub,
    },
  });

  if (!user) {
    return {
      message: 'Usuario no encontrado',
    };
  }

  if (user.refreshToken !== dto.refreshToken) {
    return {
      message: 'Refresh Token inválido',
    };
  }

  const accessToken = this.generateToken(
    user.id,
    user.email,
  );

  return {
    message: 'Nuevo Access Token',
    accessToken,
  };
}

private getRoles(user: UserWithRelations): string[] {
  return user.roles.map(
    (userRole) => userRole.role.name,
  );
}

private getPermissions(
  user: UserWithRelations,
): string[] {
  return user.roles.flatMap(
    (userRole) =>
      userRole.role.permissions.map(
        (rolePermission) =>
          rolePermission.permission.name,
      ),
  );
}

private buildUserResponse(user: UserWithRelations) {
  const roles = user.roles.map(
    (userRole: any) => userRole.role.name,
  );

  const permissions = user.roles.flatMap(
    (userRole: any) =>
      userRole.role.permissions.map(
        (rolePermission: any) => rolePermission.permission.name,
      ),
  );

  return {
    id: user.id,
    email: user.email,
    phone: user.phone,
    isActive: user.isActive,
    isVerified: user.isVerified,

    subscription: {
      plan: user.subscription?.plan,
      messageLimit: user.subscription?.messageLimit,
    },

    roles: this.getRoles(user),
  permissions: this.getPermissions(user),
};
}

private generateRefreshToken(userId: string, email: string) {
  return this.jwtService.sign(
    {
      sub: userId,
      email,
    },
    {
      expiresIn: '30d',
    },
  );
}
}
