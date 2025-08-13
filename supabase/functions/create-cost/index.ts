import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL'),
  Deno.env.get('SUPABASE_ANON_KEY'),
);

async function calculateDistance(origin, destination) {
  try {
    if (!origin || !destination)
      throw new Error('Missing origin or destination coordinates');

    const MAPBOX_API_KEY = Deno.env.get('MAPBOX_DIRECTIONS_TOKEN');
    if (!MAPBOX_API_KEY) throw new Error('Mapbox API Key not found');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const url = new URL(
      `https://api.mapbox.com/directions/v5/mapbox/driving/${origin};${destination}`,
    );
    url.searchParams.append('access_token', MAPBOX_API_KEY);
    url.searchParams.append('alternatives', 'true');
    url.searchParams.append('geometries', 'geojson');

    const response = await fetch(url.toString(), { signal: controller.signal });
    clearTimeout(timeout);

    if (!response.ok)
      throw new Error(
        `Mapbox API Error: ${response.status} ${response.statusText}`,
      );

    const data = await response.json();
    if (!data.routes || data.routes.length === 0)
      throw new Error('No routes found between coordinates.');

    const totalDistance = data.routes.reduce(
      (sum, route) => sum + route.distance,
      0,
    );
    const avgDistanceMiles = totalDistance / data.routes.length / 1609.344;

    return avgDistanceMiles;
  } catch (error) {
    throw new Error('Failed to calculate distance');
  }
}

async function calculateCost(costPerMile, distanceMiles) {
  try {
    const totalCost = (costPerMile * distanceMiles) / 100;
    return totalCost.toFixed(2);
  } catch (error) {
    console.error('Error calculating cost:', error);
    throw new Error('Failed to calculate cost');
  }
}

async function createCommuteCost(
  commuteId,
  distanceMiles,
  totalCost,
  fuelCostId,
  maxSeats,
) {
  try {
    const costPerPerson = totalCost / maxSeats;
    const { data, error } = await supabase.from('commute_costs').insert([
      {
        commute_id: commuteId,
        cost_per_person: costPerPerson,
        calculated_distance: distanceMiles,
        fuel_cost_id: fuelCostId,
      },
    ]);

    if (error) {
      console.error('Error inserting commute cost:', error);
      throw new Error('Failed to insert commute cost');
    }
    return data;
  } catch (error) {
    console.error('Error creating commute cost:', error);
    throw new Error('Failed to create commute cost');
  }
}

Deno.serve(async (req, res) => {
  const { method } = req;
  if (method === 'POST') {
    try {
      const reqBody = await req.json();
      const { record } = reqBody;
      const {
        commute_id,
        transport_mode,
        max_seats,
        vehicle_id,
        start_location_id,
        university_id,
      } = record;

      if (transport_mode !== 'Car') {
        return new Response(
          JSON.stringify({
            message: 'Transport mode is not a car',
          }),
          {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          },
        );
      }
      const { data: vehicleData, error: vehicleError } = await supabase
        .from('vehicles')
        .select('fuel_cost_id')
        .eq('vehicle_id', vehicle_id)
        .single();

      if (vehicleError) {
        return new Response(JSON.stringify({ error: vehicleError.message }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      const fuelCostId = vehicleData?.fuel_cost_id;
      if (!fuelCostId) {
        return new Response(
          JSON.stringify({
            error: 'Vehicle does not have a fuel_cost_id associated with it.',
          }),
          {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
          },
        );
      }

      const { data: fuelCostData, error: fuelCostError } = await supabase
        .from('fuel_costs')
        .select('rate_per_mile')
        .eq('fuel_cost_id', fuelCostId)
        .single();

      if (fuelCostError) {
        return new Response(JSON.stringify({ error: fuelCostError.message }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      const { data: startLocationData, error: startLocationError } =
        await supabase
          .from('start_locations')
          .select('coordinates')
          .eq('location_id', start_location_id)
          .single();

      if (startLocationError) {
        return new Response(
          JSON.stringify({ error: startLocationError.message }),
          {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
          },
        );
      }

      const { data: universityData, error: universityError } = await supabase
        .from('universities')
        .select('coordinates')
        .eq('university_id', university_id)
        .single();

      if (universityError) {
        return new Response(
          JSON.stringify({ error: universityError.message }),
          {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
          },
        );
      }

      const startLocation = `${startLocationData.coordinates}`;
      const endLocation = `${universityData.coordinates}`;

      const distanceMiles = await calculateDistance(startLocation, endLocation);
      console.log('calculated distance ' + distanceMiles);
      if (distanceMiles === null) {
        return new Response(
          JSON.stringify({ error: 'Failed to calculate distance' }),
          {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
          },
        );
      }
      const costPerPerson = await calculateCost(
        fuelCostData.rate_per_mile,
        distanceMiles,
      );
      if (costPerPerson === null) {
        return new Response(
          JSON.stringify({ error: 'Failed to calculate cost Per Person' }),
          {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
          },
        );
      }
      await createCommuteCost(
        commute_id,
        distanceMiles,
        costPerPerson,
        fuelCostId,
        max_seats,
      );
      return new Response(
        JSON.stringify({
          message: 'Commute cost created successfully',
          distance: distanceMiles,
          cost: costPerPerson,
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        },
      );
    } catch (error) {
      return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  return new Response(JSON.stringify({ error: 'Method Not Allowed' }), {
    status: 405,
    headers: { 'Content-Type': 'application/json' },
  });
});
