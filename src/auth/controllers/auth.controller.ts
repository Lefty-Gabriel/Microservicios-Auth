import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AuthService } from '../services/auth.service';

@Controller()
export class AuthController {

  constructor(
    private readonly authService: AuthService,
  ) {}

  @MessagePattern('auth.login')
  login(
    @Payload() data: any,
  ) {
    return this.authService.login(data);
  }

}