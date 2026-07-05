import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AuthService } from '../services/auth.service';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import { RefreshTokenDto } from '../dto/refresh-token.dto';
import { PermissionsDto } from './../dto/permissions.dto';


@Controller()
export class AuthController {

  constructor(
    private readonly authService: AuthService,
  ) {
    console.log('AuthController creado');
  }

  @MessagePattern('auth.login')
  login(
    @Payload() data: LoginDto,
  ) {
    return this.authService.login(data);
  }

  @MessagePattern('auth.register')
  register(
    @Payload() dto: RegisterDto,
  ) {
     console.log('Llego auth.register');
    return this.authService.register(dto);
  }

  @MessagePattern('auth.profile')
profile(@Payload() data: any) {
  console.log('Llegó auth.profile');
  return this.authService.profile(data.user);
}

@MessagePattern('auth.validate-token')
validateToken(@Payload() token: string) {
  console.log('Llegó auth.validate-token');

  return this.authService.validateToken(token);
}

@MessagePattern('auth.refresh')
refresh(
  @Payload() dto: RefreshTokenDto,
) {
  console.log('Llegó auth.refresh');

  return this.authService.refresh(dto);
}

@MessagePattern('auth.permissions')
permissions(
  @Payload() dto: PermissionsDto,
) {
  console.log('Llegó auth.permissions');

  return this.authService.permissions(dto);
}

}