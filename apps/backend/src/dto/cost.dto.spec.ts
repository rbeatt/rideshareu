import { CostData } from './cost.dto';

describe('CostData', () => {
  it('should create a CostData instance', () => {
    const costData = new CostData();
    expect(costData).toBeInstanceOf(CostData);
  });

  it('should set and get properties correctly', () => {
    const costData = new CostData();
    costData.commuteId = 1;
    costData.costPerPerson = 10.5;
    costData.calculatedDistance = 15.5;
    costData.fuelCostId = 2;

    expect(costData.commuteId).toBe(1);
    expect(costData.costPerPerson).toBe(10.5);
    expect(costData.calculatedDistance).toBe(15.5);
    expect(costData.fuelCostId).toBe(2);
  });
});
