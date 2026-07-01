import { Injectable } from '@nestjs/common';

@Injectable()
export class AuthService {

  login(data: any) {

    console.log('Datos recibidos:', data);

    return {
      message: 'Hola desde Auth Service',
      data,
    };

  }

}