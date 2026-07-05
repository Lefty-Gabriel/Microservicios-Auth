  import { IsUUID } from 'class-validator';

  export class PermissionsDto {
    @IsUUID()
    userId: string;
  }