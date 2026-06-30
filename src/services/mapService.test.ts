import { describe, it, expect } from 'vitest';
import { mapService } from '../services/mapService';

describe('Map Service', () => {
  it('should get current location', async () => {
    const location = await mapService.getCurrentLocation();
    expect(location.latitude).toBeDefined();
    expect(location.longitude).toBeDefined();
  });

  it('should plan walking route', async () => {
    const start = { latitude: 39.908823, longitude: 116.39747 };
    const end = { latitude: 39.909823, longitude: 116.39847 };
    const route = await mapService.planRoute(start, end, 'walking');

    expect(route.distance).toBeDefined();
    expect(route.duration).toBeDefined();
    expect(route.steps?.length).toBeGreaterThan(0);
    expect(route.startLocation).toBeDefined();
    expect(route.endLocation).toBeDefined();
  });

  it('should plan routes for all travel modes', async () => {
    const start = { latitude: 39.908823, longitude: 116.39747 };
    const end = { latitude: 39.909823, longitude: 116.39847 };

    const walkingRoute = await mapService.planRoute(start, end, 'walking');
    const ridingRoute = await mapService.planRoute(start, end, 'riding');
    const transitRoute = await mapService.planRoute(start, end, 'transit');
    const drivingRoute = await mapService.planRoute(start, end, 'driving');

    expect(walkingRoute.distance).toBeDefined();
    expect(ridingRoute.distance).toBeDefined();
    expect(transitRoute.distance).toBeDefined();
    expect(drivingRoute.distance).toBeDefined();
  });

  it('should search places by name', async () => {
    const places = await mapService.getPlaceByName('教学');
    expect(places.length).toBeGreaterThan(0);
    expect(places[0].name).toContain('教学');
  });

  it('should get favorite places', async () => {
    const places = await mapService.getFavoritePlaces();
    expect(Array.isArray(places)).toBe(true);
    places.forEach(place => {
      expect(place.isFavorite).toBe(true);
    });
  });

  it('should get all places', async () => {
    const places = await mapService.getAllPlaces();
    expect(Array.isArray(places)).toBe(true);
    expect(places.length).toBeGreaterThan(0);
  });
});