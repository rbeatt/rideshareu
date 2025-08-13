import { CommuteStatus, TransportMode } from './commute.dto';
import {
  CommuteCostData,
  CommuteDetails,
  CostData,
  FuelCost,
  StartLocation,
  Transmission,
  University,
  UserProfileData,
  Vehicle,
} from './commutecombined.dto';

describe('CommuteCombined DTOs', () => {
  describe('StartLocation', () => {
    it('should create a StartLocation instance', () => {
      const startLocation = new StartLocation();
      expect(startLocation).toBeInstanceOf(StartLocation);
    });

    it('should set and get properties correctly', () => {
      const startLocation = new StartLocation();
      startLocation.locationId = 1;
      startLocation.locationName = 'Test Location';
      startLocation.coordinates = '40.7128,-74.0060';

      expect(startLocation.locationId).toBe(1);
      expect(startLocation.locationName).toBe('Test Location');
      expect(startLocation.coordinates).toBe('40.7128,-74.0060');
    });
  });

  describe('University', () => {
    it('should create a University instance', () => {
      const university = new University();
      expect(university).toBeInstanceOf(University);
    });

    it('should set and get properties correctly', () => {
      const university = new University();
      university.universityId = 1;
      university.universityName = 'Test University';
      university.coordinates = '40.7128,-74.0060';

      expect(university.universityId).toBe(1);
      expect(university.universityName).toBe('Test University');
      expect(university.coordinates).toBe('40.7128,-74.0060');
    });
  });

  describe('UserProfileData', () => {
    it('should create a UserProfileData instance', () => {
      const userProfileData = new UserProfileData();
      expect(userProfileData).toBeInstanceOf(UserProfileData);
    });

    it('should set and get properties correctly', () => {
      const userProfileData = new UserProfileData();
      userProfileData.userId = 'testId';
      userProfileData.firstName = 'John';
      userProfileData.lastName = 'Doe';

      expect(userProfileData.userId).toBe('testId');
      expect(userProfileData.firstName).toBe('John');
      expect(userProfileData.lastName).toBe('Doe');
    });
  });

  describe('FuelCost', () => {
    it('should create a FuelCost instance', () => {
      const fuelCost = new FuelCost();
      expect(fuelCost).toBeInstanceOf(FuelCost);
    });

    it('should set and get properties correctly', () => {
      const fuelCost = new FuelCost();
      fuelCost.fuelCostId = 1;
      fuelCost.fuelType = 'Petrol';
      fuelCost.engineSizeMin = 1000;
      fuelCost.engineSizeMax = 2000;
      fuelCost.ratePerMile = 0.15;

      expect(fuelCost.fuelCostId).toBe(1);
      expect(fuelCost.fuelType).toBe('Petrol');
      expect(fuelCost.engineSizeMin).toBe(1000);
      expect(fuelCost.engineSizeMax).toBe(2000);
      expect(fuelCost.ratePerMile).toBe(0.15);
    });
  });

  describe('Vehicle', () => {
    it('should create a Vehicle instance', () => {
      const vehicle = new Vehicle();
      expect(vehicle).toBeInstanceOf(Vehicle);
    });

    it('should set and get properties correctly', () => {
      const vehicle = new Vehicle();
      vehicle.vehicleId = 1;
      vehicle.make = 'Toyota';
      vehicle.model = 'Corolla';
      vehicle.description = 'Compact car';
      vehicle.transmission = Transmission.MANUAL;
      vehicle.engineCapacity = 1600;

      expect(vehicle.vehicleId).toBe(1);
      expect(vehicle.make).toBe('Toyota');
      expect(vehicle.model).toBe('Corolla');
      expect(vehicle.description).toBe('Compact car');
      expect(vehicle.transmission).toBe(Transmission.MANUAL);
      expect(vehicle.engineCapacity).toBe(1600);
    });
  });

  describe('CommuteDetails', () => {
    it('should create a CommuteDetails instance', () => {
      const commuteDetails = new CommuteDetails();
      expect(commuteDetails).toBeInstanceOf(CommuteDetails);
    });

    it('should set and get properties correctly', () => {
      const commuteDetails = new CommuteDetails();
      commuteDetails.commuteId = 1;
      commuteDetails.createdAt = '2023-05-01T12:00:00Z';
      commuteDetails.userProfile = new UserProfileData();
      commuteDetails.startLocation = new StartLocation();
      commuteDetails.transportMode = TransportMode.CAR;
      commuteDetails.availableSeats = 4;
      commuteDetails.maxSeats = 4;
      commuteDetails.departureDateTime = '2023-05-02T09:00:00Z';
      commuteDetails.commuteStatus = CommuteStatus.IN_PROGRESS;
      commuteDetails.description = 'Morning commute';
      commuteDetails.vehicle = new Vehicle();
      commuteDetails.universities = new University();
      commuteDetails.cost = new CostData();

      expect(commuteDetails.commuteId).toBe(1);
      expect(commuteDetails.createdAt).toBe('2023-05-01T12:00:00Z');
      expect(commuteDetails.userProfile).toBeInstanceOf(UserProfileData);
      expect(commuteDetails.startLocation).toBeInstanceOf(StartLocation);
      expect(commuteDetails.transportMode).toBe(TransportMode.CAR);
      expect(commuteDetails.availableSeats).toBe(4);
      expect(commuteDetails.maxSeats).toBe(4);
      expect(commuteDetails.departureDateTime).toBe('2023-05-02T09:00:00Z');
      expect(commuteDetails.commuteStatus).toBe(CommuteStatus.IN_PROGRESS);
      expect(commuteDetails.description).toBe('Morning commute');
      expect(commuteDetails.vehicle).toBeInstanceOf(Vehicle);
      expect(commuteDetails.universities).toBeInstanceOf(University);
      expect(commuteDetails.cost).toBeInstanceOf(CostData);
    });
  });

  describe('CostData', () => {
    it('should create a CostData instance', () => {
      const costData = new CostData();
      expect(costData).toBeInstanceOf(CostData);
    });

    it('should set and get properties correctly', () => {
      const costData = new CostData();
      costData.commuteId = 1;
      costData.costPerPerson = 10.5;
      costData.calculateDistance = 15.5;
      costData.fuelCostId = 2;

      expect(costData.commuteId).toBe(1);
      expect(costData.costPerPerson).toBe(10.5);
      expect(costData.calculateDistance).toBe(15.5);
      expect(costData.fuelCostId).toBe(2);
    });
  });

  describe('CommuteCostData', () => {
    it('should create a CommuteCostData instance', () => {
      const commuteCostData = new CommuteCostData();
      expect(commuteCostData).toBeInstanceOf(CommuteCostData);
    });

    it('should set and get properties correctly', () => {
      const commuteCostData = new CommuteCostData();
      commuteCostData.commuteId = 1;
      commuteCostData.startLocation = new StartLocation();
      commuteCostData.transportMode = TransportMode.CAR;
      commuteCostData.vehicle = new Vehicle();
      commuteCostData.universities = new University();

      expect(commuteCostData.commuteId).toBe(1);
      expect(commuteCostData.startLocation).toBeInstanceOf(StartLocation);
      expect(commuteCostData.transportMode).toBe(TransportMode.CAR);
      expect(commuteCostData.vehicle).toBeInstanceOf(Vehicle);
      expect(commuteCostData.universities).toBeInstanceOf(University);
    });
  });
});
