export interface ItineraryStop {
  id: string;
  mileage: number;
  location: string;
  isClickable: boolean;
  linkedTownId?: string;
}

export const itineraryStops: ItineraryStop[] = [
  { id: 'i1',  mileage: 0,    location: 'Banff, AB',             isClickable: true,  linkedTownId: '1' },
  { id: 'i2',  mileage: 155,  location: 'Fernie, BC',            isClickable: true,  linkedTownId: '2' },
  { id: 'i3',  mileage: 265,  location: 'US / CAN Border',       isClickable: false },
  { id: 'i4',  mileage: 275,  location: 'Eureka, MT',            isClickable: true,  linkedTownId: '3' },
  { id: 'i5',  mileage: 365,  location: 'Whitefish, MT',         isClickable: true,  linkedTownId: '4' },
  { id: 'i6',  mileage: 535,  location: 'Ovando, MT',            isClickable: true,  linkedTownId: '5' },
  { id: 'i7',  mileage: 575,  location: 'Lincoln, MT',           isClickable: true,  linkedTownId: '16' },
  { id: 'i8',  mileage: 635,  location: 'Helena, MT',            isClickable: true,  linkedTownId: '17' },
  { id: 'i9',  mileage: 715,  location: 'Butte, MT',             isClickable: true,  linkedTownId: '18' },
  { id: 'i10', mileage: 760,  location: 'Wise River, MT',        isClickable: true,  linkedTownId: '19' },
  { id: 'i11', mileage: 900,  location: 'Lima, MT',              isClickable: true,  linkedTownId: '6' },
  { id: 'i12', mileage: 1000,  location: 'Island Park, ID',       isClickable: true,  linkedTownId: '8' },
  { id: 'i13', mileage: 1225, location: 'Pinedale, WY',          isClickable: true,  linkedTownId: '9' },
  { id: 'i14', mileage: 1310, location: 'Atlantic City, WY',     isClickable: true,  linkedTownId: '20' },
  { id: 'i15', mileage: 1405, location: 'Wamsutter, WY',         isClickable: true,  linkedTownId: '21' },
  { id: 'i16', mileage: 1545, location: 'Steamboat Springs, CO', isClickable: true,  linkedTownId: '11' },
  { id: 'i17', mileage: 1680, location: 'Frisco, CO',            isClickable: true,  linkedTownId: '22' },
  { id: 'i18', mileage: 1745, location: 'Hartsel, CO',           isClickable: true,  linkedTownId: '23' },
  { id: 'i19', mileage: 1790, location: 'Salida, CO',            isClickable: true,  linkedTownId: '13' },
  { id: 'i20', mileage: 1945, location: 'Del Norte, CO',         isClickable: true,  linkedTownId: '14' },
  { id: 'i21', mileage: 2115, location: 'Abiquiu, NM',           isClickable: true,  linkedTownId: '24' },
  { id: 'i22', mileage: 2195, location: 'Cuba, NM',              isClickable: true,  linkedTownId: '25' },
  { id: 'i23', mileage: 2315, location: 'Grants, NM',            isClickable: true,  linkedTownId: '26' },
  { id: 'i24', mileage: 2385, location: 'Pie Town, NM',          isClickable: true,  linkedTownId: '27' },
  { id: 'i25', mileage: 2560, location: 'Silver City, NM',       isClickable: true,  linkedTownId: '28' },
  { id: 'i26', mileage: 2650, location: 'Hachita, NM',           isClickable: true,  linkedTownId: '29' },
  { id: 'i27', mileage: 2700, location: 'Antelope Wells, NM',    isClickable: true,  linkedTownId: '15' },
];

// alias for any code still referencing itinerary
export const itinerary = itineraryStops;
