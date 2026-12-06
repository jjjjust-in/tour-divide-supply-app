// The Passport: nine things every Divide rider should do. Edit freely; the
// ids are what riders' stamps are saved under, so keep an id once it ships.
// `mile` is the southbound route mile (the app flips it for northbound riders).

export interface MustDo {
  id: string;
  name: string;
  /** Short line under the name */
  where: string;
  /** One short sentence: the lead line in the stamp's sheet, and on the stamp until its artwork is in */
  tagline: string;
  mile: number;
  /** A sentence or two for the stamp's detail sheet */
  about: string;
}

export const MUST_DOS: MustDo[] = [
  {
    id: 'banff',
    name: 'Roll out of Banff',
    where: 'AB',
    tagline: 'Where the Grand Depart begins.',
    mile: 0,
    about: 'Where it all starts. The Grand Depart leaves Banff the second Friday of June, and Canada to Mexico is all that is left.',
  },
  {
    id: 'roosville',
    name: 'Cross at Roosville',
    where: 'US border',
    tagline: 'Cross into the US by bike.',
    mile: 265,
    about: 'The US border crossing just north of Eureka, Montana. Have your passport where you can reach it.',
  },
  {
    id: 'red-meadow',
    name: 'Red Meadow Lake',
    where: 'MT',
    tagline: 'Snow can linger into June.',
    mile: 343,
    about: 'A high lake in the Whitefish Range between Whitefish and Polebridge. Snow can hang on up here well into June.',
  },
  {
    id: 'fleecer',
    name: 'Fleecer Ridge',
    where: 'MT',
    tagline: 'A steep, loose drop to Wise River.',
    mile: 756,
    about: 'The steep, loose descent before Wise River. Plenty of riders walk it, and there is no shame in that.',
  },
  {
    id: 'basin',
    name: 'The Great Divide Basin',
    where: 'WY',
    tagline: '95 miles of desert, no services.',
    mile: 1310,
    about: 'High desert from Atlantic City to Wamsutter, about 95 miles with no services. Carry the water and food to cross it.',
  },
  {
    id: 'brush-mountain',
    name: 'Brush Mountain Lodge',
    where: 'CO',
    tagline: 'A legendary rider stop.',
    mile: 1500,
    about: 'A legendary rider stop just into Colorado, between Wamsutter and Steamboat Springs.',
  },
  {
    id: 'indiana-pass',
    name: 'Indiana Pass',
    where: 'CO',
    tagline: "The route's high point, 11,958'.",
    mile: 1981,
    about: 'It tops out on the long climb from Del Norte toward Platoro.',
  },
  {
    id: 'toaster-house',
    name: 'The Toaster House',
    where: 'Pie Town, NM',
    tagline: 'An open house for riders.',
    mile: 2385,
    about: 'An open house for hikers and riders in Pie Town, New Mexico. Leave it better than you found it.',
  },
  {
    id: 'antelope-wells',
    name: 'Antelope Wells',
    where: 'NM',
    tagline: 'The finish at the Mexico border.',
    mile: 2700,
    about: 'The finish, at the Mexico border. Take the photo by the sign.',
  },
];
