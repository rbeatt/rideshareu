import { Test, TestingModule } from '@nestjs/testing';
import { VehicleController } from './vehicle.controller';
import { VehicleModule } from './vehicle.module';
import { VehicleService } from './vehicle.service';

describe('VehicleModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [VehicleModule],
    }).compile();
  });

  it('should provide VehicleService', () => {
    const vehicleService = module.get<VehicleService>(VehicleService);
    expect(vehicleService).toBeDefined();
  });

  it('should provide VehicleController', () => {
    const vehicleController = module.get<VehicleController>(VehicleController);
    expect(vehicleController).toBeDefined();
  });
});
