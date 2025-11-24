import * as Location from 'expo-location';
import type { ObservationLocation } from '../types';

export async function ensureLocationPermissions(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Permita o uso da localização para registrar suas recordações.');
  }
  return true;
}

export async function captureCurrentLocation(): Promise<ObservationLocation> {
  const coords = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.BestForNavigation });
  const [address] = await Location.reverseGeocodeAsync(coords.coords);
  return {
    coords: coords.coords,
    label: address
      ? `${address.street ?? 'Rua desconhecida'}, ${address.district ?? ''}`.trim()
      : 'Sem endereço',
    timestamp: coords.timestamp,
  };
}
