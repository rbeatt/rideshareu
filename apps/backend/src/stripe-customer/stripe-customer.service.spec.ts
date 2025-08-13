const createChainableQuery = (response: any) => {
  const chainable: any = {
    eq: jest.fn(() => chainable),
    update: jest.fn(() => chainable),
    insert: jest.fn(() => chainable),
    select: jest.fn(() => chainable),
    maybeSingle: jest.fn(() => Promise.resolve(response)),
    then: (resolve: any, reject: any) =>
      Promise.resolve(response).then(resolve, reject),
    catch: (onReject: any) => Promise.resolve(response).catch(onReject),
  };
  return chainable;
};

describe('StripeCustomerService', () => {
  let stripeCustomerService: any;
  let fakeSupabase: any;
  let fakeStripeService: Partial<any>;

  beforeEach(() => {
    fakeSupabase = {
      from: jest.fn((table: string) => {
        if (table === 'stripe_customers') {
          return createChainableQuery({ data: null, error: null });
        }
        return {};
      }),
    };

    fakeStripeService = {
      updatePaymentMethod: jest.fn().mockResolvedValue({}),
    };

    const supabaseProvider: any = {
      getClient: () => fakeSupabase,
    };

    stripeCustomerService =
      new (require('./stripe-customer.service').StripeCustomerService)(
        supabaseProvider,
        fakeStripeService,
      );
  });

  describe('createStripeCustomer', () => {
    it('should create a stripe customer record successfully', async () => {
      const expectedData = [{ id: 1 }];
      const fakeInsert = createChainableQuery({
        data: expectedData,
        error: null,
      });
      fakeSupabase.from.mockReturnValueOnce(fakeInsert);

      const result = await stripeCustomerService.createStripeCustomer(
        'user123',
        'cus_123',
        'pm_123',
      );
      expect(result).toEqual(expectedData);
      expect(fakeSupabase.from).toHaveBeenCalledWith('stripe_customers');
      expect(fakeInsert.insert).toHaveBeenCalledWith({
        user_id: 'user123',
        stripe_customer_id: 'cus_123',
        stripe_payment_method_id: 'pm_123',
      });
    });

    it('should handle errors when creating a stripe customer', async () => {
      const errorObj = new Error('Insert error');
      const fakeInsert = createChainableQuery({ data: null, error: errorObj });
      fakeSupabase.from.mockReturnValueOnce(fakeInsert);

      await expect(
        stripeCustomerService.createStripeCustomer(
          'user123',
          'cus_123',
          'pm_123',
        ),
      ).rejects.toThrow();
    });
  });

  describe('getStripeCustomerId', () => {
    it('should return stripe customer id when found', async () => {
      const fakeResponse = {
        data: { stripe_customer_id: 'cus_123' },
        error: null,
      };
      const fakeSelect = createChainableQuery(fakeResponse);
      fakeSupabase.from.mockReturnValueOnce(fakeSelect);

      const result = await stripeCustomerService.getStripeCustomerId('user123');
      expect(result).toEqual('cus_123');
      expect(fakeSupabase.from).toHaveBeenCalledWith('stripe_customers');
      expect(fakeSelect.select).toHaveBeenCalledWith('stripe_customer_id');
      expect(fakeSelect.eq).toHaveBeenCalledWith('user_id', 'user123');
    });

    it('should return null if no stripe customer is found', async () => {
      const fakeResponse = { data: null, error: null };
      const fakeSelect = createChainableQuery(fakeResponse);
      fakeSupabase.from.mockReturnValueOnce(fakeSelect);

      const result = await stripeCustomerService.getStripeCustomerId('user123');
      expect(result).toBeNull();
    });

    it('should handle errors when retrieving stripe customer id', async () => {
      const errorObj = new Error('Select error');
      const fakeResponse = { data: null, error: errorObj };
      const fakeSelect = createChainableQuery(fakeResponse);
      fakeSupabase.from.mockReturnValueOnce(fakeSelect);

      await expect(
        stripeCustomerService.getStripeCustomerId('user123'),
      ).rejects.toThrow();
    });
  });

  describe('updatePaymentMethod', () => {
    it('should update payment method successfully', async () => {
      const fakeSelect = createChainableQuery({
        data: { stripe_customer_id: 'cus_123' },
        error: null,
      });
      fakeSupabase.from.mockReturnValueOnce(fakeSelect);
      const fakeUpdate = createChainableQuery({
        data: { updated: true },
        error: null,
      });
      fakeSupabase.from.mockReturnValueOnce(fakeUpdate);

      await stripeCustomerService.updatePaymentMethod('user123', 'pm_new');
      expect(fakeStripeService.updatePaymentMethod).toHaveBeenCalledWith(
        'cus_123',
        'pm_new',
      );
      expect(fakeSupabase.from).toHaveBeenCalledWith('stripe_customers');
      expect(fakeUpdate.update).toHaveBeenCalledWith({
        stripe_payment_method_id: 'pm_new',
      });
      expect(fakeUpdate.eq).toHaveBeenCalledWith('user_id', 'user123');
    });

    it('should handle errors during updatePaymentMethod', async () => {
      const fakeSelect = createChainableQuery({
        data: { stripe_customer_id: 'cus_123' },
        error: null,
      });
      fakeSupabase.from.mockReturnValueOnce(fakeSelect);
      const errorObj = new Error('Update error');
      const fakeUpdate = createChainableQuery({ data: null, error: errorObj });
      fakeSupabase.from.mockReturnValueOnce(fakeUpdate);

      await expect(
        stripeCustomerService.updatePaymentMethod('user123', 'pm_new'),
      ).rejects.toThrow();
    });
  });
});
