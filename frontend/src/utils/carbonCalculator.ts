export const EMISSION_FACTORS: Record<string, number> = {
  Flight: 0.25,
  Car: 0.12,
  Bus: 0.05,
  Train: 0.02,
}

export const TRANSPORT_TYPES = Object.keys(EMISSION_FACTORS)

export function calculateEmissions(distanceKm: number, transport: string): number {
  const factor = EMISSION_FACTORS[transport] ?? 0
  return distanceKm * factor
}

export function getAllModeEmissions(distanceKm: number) {
  return TRANSPORT_TYPES.map(mode => ({
    mode,
    emissions: calculateEmissions(distanceKm, mode),
    factor: EMISSION_FACTORS[mode],
  }))
}

export function getSustainabilityRating(emissionsKg: number): { label: string; badge: string; color: string; icon: string } {
  if (emissionsKg <= 20) return { label: 'Excellent', badge: '🌱', color: 'text-green-500', icon: '🌱' }
  if (emissionsKg <= 50) return { label: 'Good', badge: '✅', color: 'text-blue-500', icon: '✅' }
  if (emissionsKg <= 100) return { label: 'Moderate', badge: '⚠️', color: 'text-yellow-500', icon: '⚠️' }
  return { label: 'High Impact', badge: '🔴', color: 'text-red-500', icon: '🔴' }
}

export function getAlternatives(currentMode: string, distanceKm: number, currentEmissions: number) {
  return TRANSPORT_TYPES
    .filter(m => m !== currentMode)
    .map(mode => {
      const emissions = calculateEmissions(distanceKm, mode)
      return {
        mode,
        emissions,
        savings: currentEmissions - emissions,
        savingsPercent: currentEmissions > 0 ? ((currentEmissions - emissions) / currentEmissions) * 100 : 0,
      }
    })
    .sort((a, b) => a.emissions - b.emissions)
}
