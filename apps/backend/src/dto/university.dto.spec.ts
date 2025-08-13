import { UniversityData } from './university.dto';

describe('UniversityData', () => {
  it('should create a UniversityData instance', () => {
    const universityData = new UniversityData();
    expect(universityData).toBeInstanceOf(UniversityData);
  });

  it('should set and get properties correctly', () => {
    const universityData = new UniversityData();
    universityData.universityId = 1;
    universityData.universityName = 'Test University';

    expect(universityData.universityId).toBe(1);
    expect(universityData.universityName).toBe('Test University');
  });
});
