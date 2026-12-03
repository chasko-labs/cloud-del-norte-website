// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

/**
 * Norte weather carousel — destinations the AWS user group community
 * collectively spans. Bryan v0.0.0073: rotate through these via tap / swipe.
 *
 * Coordinates kept local to the module so we don't need a network call to
 * resolve them. Open-Meteo's free /v1/forecast accepts arbitrary lat/lon.
 */

export interface City {
	readonly key: string;
	readonly label: string;
	readonly latitude: number;
	readonly longitude: number;
	/** IANA timezone — keeps the daily-array buckets aligned to local day */
	readonly timezone: string;
}

const ALL_CITIES: City[] = [
	{
		key: "el_paso",
		label: "El Paso Del Norte",
		latitude: 31.7619,
		longitude: -106.485,
		timezone: "America/Denver",
	},
	{
		key: "mescalero",
		label: "mescalero",
		latitude: 33.1532,
		longitude: -105.7825,
		timezone: "America/Denver",
	},
	{
		key: "santa_fe",
		label: "santa fe",
		latitude: 35.687,
		longitude: -105.9378,
		timezone: "America/Denver",
	},
	{
		key: "south_padre",
		label: "south padre",
		latitude: 26.1118,
		longitude: -97.1681,
		timezone: "America/Chicago",
	},
	{
		key: "creel",
		label: "creel",
		latitude: 27.7515,
		longitude: -107.6321,
		timezone: "America/Chihuahua",
	},
	{
		key: "paquime",
		// Paquimé archaeological zone, Casas Grandes, Chihuahua. Open-Meteo
		// resolves to the Casas Grandes municipal grid cell — bryan: "if
		// weather from paquime isn't available use casas grandes". Same cell.
		label: "paquimé",
		latitude: 30.37,
		longitude: -107.95,
		timezone: "America/Chihuahua",
	},
];

/**
 * Fisher-Yates shuffle — pure function, returns a new array. Bryan v0.0.0076:
 * "have the order of the cities randomize on load so a different city is
 * featured each load - but the sequence will need to be the same after
 * loading so that the scrolling is sensical". The shuffle runs ONCE at
 * module load; CITIES is captured as a const so all consumers (Weather
 * component, dot indicator, swipe handlers) see the same stable order.
 */
function shuffle<T>(arr: readonly T[]): T[] {
	const out = arr.slice();
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

export const CITIES: City[] = shuffle(ALL_CITIES);
