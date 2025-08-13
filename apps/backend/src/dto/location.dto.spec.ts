import { StartLocation } from './location.dto';

describe('StartLocation', () => {
  it('should create a StartLocation instance', () => {
    const startLocation = new StartLocation();
    expect(startLocation).toBeInstanceOf(StartLocation);
  });

  it('should set and get properties correctly', () => {
    const startLocation = new StartLocation();
    startLocation.locationId = 1;
    startLocation.locationName = 'Test Location';

    expect(startLocation.locationId).toBe(1);
    expect(startLocation.locationName).toBe('Test Location');
  });
});
