// Justin's 2026 Tour Divide, from his Strava rides, for demoing the app.
// Times are Mountain Daylight Time (UTC-6), which Banff and every state on the
// route share in June.
//
// Measured from Strava GPS:
//   start           Day 1 ride start, Banff
//   state lines     Day 2 (US border at Roosville), Day 8 (Red Rock Pass, MT/ID,
//                   the day's high point; ID/WY at 111.047°W), Day 11 (WY/CO at
//                   41°N), Day 16 (CO/NM at 37°N), interpolated between GPS points
//   finish          start + the official 20d 13h 55m (trackleaders.com)
// Estimated from the day's route position (to within an hour or so):
//   Red Meadow Lake, Fleecer Ridge, Indiana Pass, the Toaster House
// From GPS stops: the Great Divide Basin (Wamsutter arrival) and Brush Mountain
// Lodge (where Day 11 ended).

const at = (local: string) => new Date(`${local}-06:00`).getTime();

export const DEMO_2026 = {
  year: 2026,
  title: 'Tour Divide 2026',
  start: at('2026-06-12T07:10:42'),
  finish: at('2026-07-02T21:05:42'),
  states: [
    { title: 'Montana', at: at('2026-06-13T19:52:21') },
    { title: 'Idaho', at: at('2026-06-19T07:43:26') },
    { title: 'Wyoming', at: at('2026-06-19T15:11:38') },
    { title: 'Colorado', at: at('2026-06-22T21:18:30') },
    { title: 'New Mexico', at: at('2026-06-27T19:00:29') },
  ],
  /** Passport stamps, by must-do id */
  stamps: {
    banff: at('2026-06-12T07:10:42'),
    roosville: at('2026-06-13T19:52:21'),
    'red-meadow': at('2026-06-14T11:50:00'),
    fleecer: at('2026-06-17T19:55:00'),
    basin: at('2026-06-22T13:28:48'),
    'brush-mountain': at('2026-06-22T22:39:13'),
    'indiana-pass': at('2026-06-27T11:45:54'),
    'toaster-house': at('2026-06-30T18:20:00'),
    'antelope-wells': at('2026-07-02T21:05:42'),
  } as Record<string, number>,
};
