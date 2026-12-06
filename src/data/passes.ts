// Passes and points of interest on the elevation profile.
//
// Route miles come from Justin's elevation profile design, snapped to the
// profile's local high point, then rescaled between towns to the official 2026
// trackleaders mileposts (towns rounded to the nearest 5) (December 2026). Elevations come from the source listed on each
// pass; 'profile' means no reliable published figure was found and the value
// is read off the elevation artwork (about +/-150 ft). Checked October 2026.

export interface RoutePoi {
  id: string;
  name: string;
  mile: number;
  elevationFt: number;
  /** Where the elevation comes from. 'profile' means read off the elevation artwork (about +/-150 ft). */
  source: string;
}

export const ROUTE_POIS: RoutePoi[] = [
  { id: 'koko-claims', name: 'Koko Claims', mile: 104, elevationFt: 6730, source: 'profile' },
  { id: 'cabin-pass', name: 'Cabin Pass', mile: 220, elevationFt: 5600, source: 'profile' },
  { id: 'galton-pass', name: 'Galton Pass', mile: 257, elevationFt: 6070, source: 'komoot: 1850 m' },
  { id: 'red-meadow', name: 'Red Meadow', mile: 343, elevationFt: 5630, source: 'bikepacking.com Red Meadow Pass route' },
  { id: 'bug-creek', name: 'Bug Creek', mile: 423, elevationFt: 4940, source: 'profile' },
  { id: 'richmond-peak', name: 'Richmond Peak', mile: 498, elevationFt: 6700, source: 'profile' },
  { id: 'huckleberry-pass', name: 'Huckleberry Pass', mile: 561, elevationFt: 5960, source: 'profile' },
  { id: 'lava-mountain', name: 'Lava Mountain', mile: 669, elevationFt: 7470, source: 'profile' },
  { id: 'fleecer-ridge', name: 'Fleecer Ridge', mile: 756, elevationFt: 7840, source: 'profile' },
  { id: 'old-bannack-road', name: 'Old Bannack Road', mile: 869, elevationFt: 7880, source: 'profile' },
  { id: 'red-rock-pass', name: 'Red Rock Pass', mile: 979, elevationFt: 7152, source: 'Wikipedia: 7,152 ft (2,180 m)' },
  { id: 'togwotee-pass', name: 'Togwotee Pass', mile: 1135, elevationFt: 9658, source: 'Wikipedia: 9,658 ft (US 26/287); mile snapped to the profile high point' },
  { id: 'union-pass', name: 'Union Pass', mile: 1162, elevationFt: 9212, source: 'TopoQuest (USGS)' },
  { id: 'lander-cutoff', name: 'Lander Cutoff', mile: 1285, elevationFt: 8240, source: 'profile (one rider log from Boulder to Atlantic City: 2480 m high point)' },
  { id: 'sand-mountain', name: 'Sand Mountain', mile: 1517, elevationFt: 9840, source: 'two CycleBlaze rider logs from Brush Mountain Lodge: 3000 m and 3002 m high point' },
  { id: 'lynx-pass', name: 'Lynx Pass', mile: 1606, elevationFt: 8953, source: 'TopoQuest (USGS)' },
  { id: 'ute-pass', name: 'Ute Pass', mile: 1667, elevationFt: 9524, source: 'Wikipedia: 9,524 ft (Grand/Summit County line); mile snapped to the profile high point' },
  { id: 'boreas-pass', name: 'Boreas Pass', mile: 1712, elevationFt: 11481, source: 'Wikipedia (NAVD 88)' },
  { id: 'marshall-pass', name: 'Marshall Pass', mile: 1829, elevationFt: 10846, source: 'cyclepass.com' },
  { id: 'carnero-pass', name: 'Carnero Pass', mile: 1922, elevationFt: 10166, source: 'passbagger.org (USGS BGN: 10,170)' },
  { id: 'indiana-pass', name: 'Indiana Pass', mile: 1981, elevationFt: 11958, source: 'passbagger.org road crest (often quoted as 11,910)' },
  { id: 'la-manga-pass', name: 'La Manga Pass', mile: 2034, elevationFt: 10230, source: 'Wikipedia: 10,230 ft (CO 17); mile snapped to the profile high point after Platoro' },
  { id: 'polvadera', name: 'Polvadera', mile: 2162, elevationFt: 10328, source: 'MTB Project Polvadera Mesa high point' },
  { id: 'mangas-road-climb', name: 'Mangas Road Climb', mile: 2429, elevationFt: 8340, source: 'profile (on Mangas Road near Valle Tio Vinces Campground, 8,134 ft)' },
  { id: 'gila-high-point', name: 'Gila High Point', mile: 2530, elevationFt: 8030, source: 'profile' },
  { id: 'hachita-peak', name: 'Hachita Peak', mile: 2671, elevationFt: 5140, source: 'profile' },
];

/**
 * Total climbing for the whole route, shown when the elevation profile is
 * tapped. Justin's figure for 2026, just under 190,000 ft. (The trackleaders
 * 2026 profile sums to about 170,000 ft, but it samples every 0.1-0.3 mi and
 * smooths over short climbs.)
 */
export const TOTAL_CLIMBING_FT = 190000;
