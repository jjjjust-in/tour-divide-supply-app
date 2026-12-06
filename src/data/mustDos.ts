// The Passport: nine things every Divide rider should do. Edit freely; the
// ids are what riders' stamps are saved under, so keep an id once it ships.

export interface MustDo {
  id: string;
  name: string;
  /** Short line under the name */
  where: string;
}

export const MUST_DOS: MustDo[] = [
  { id: 'banff', name: 'Roll out of Banff', where: 'AB' },
  { id: 'roosville', name: 'Cross at Roosville', where: 'US border' },
  { id: 'red-meadow', name: 'Red Meadow Lake', where: 'MT' },
  { id: 'fleecer', name: 'Fleecer Ridge', where: 'MT' },
  { id: 'basin', name: 'The Great Divide Basin', where: 'WY' },
  { id: 'brush-mountain', name: 'Brush Mountain Lodge', where: 'CO' },
  { id: 'indiana-pass', name: 'Indiana Pass', where: 'High point, CO' },
  { id: 'toaster-house', name: 'The Toaster House', where: 'Pie Town, NM' },
  { id: 'antelope-wells', name: 'Antelope Wells', where: 'NM' },
];
