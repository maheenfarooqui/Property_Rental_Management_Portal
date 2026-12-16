// Sample accounts and listings. The emails and phone numbers are made up.
// Photos are from unsplash.com (free licence), listed by photo id. The first one is the cover.
export const agent = { name: "Bilal Ahmed", email: "bilal.agent@example.com", phone: "0300-0000100" };

export const owners = [
  {
    name: "Ahmed Raza",
    email: "ahmed.owner@example.com",
    phone: "0300-0000001",
    visitTimes: ["11:00", "12:00", "16:00", "17:00"],
    property: {
      title: "Five-bedroom house with pool in DHA Phase 6",
      description:
        "Double-storey house on a quiet street off Khayaban-e-Shahbaz. The ground floor has an open lounge that faces the pool and lawn, a dining area and a guest bedroom. Four bedrooms with attached bathrooms are upstairs.\n\nServant quarter and parking for three cars. Families preferred.",
      propertyType: "House",
      rent: 450000,
      location: "Khayaban-e-Shahbaz, DHA Phase 6, Karachi",
      bedrooms: 5,
      bathrooms: 6,
      area: 4500,
      amenities: ["Swimming pool", "Lawn", "Parking for 3 cars", "Servant quarter", "Standby generator"],
    },
    photos: ["1580587771525-78b9dba3b914", "1600607687939-ce8a6c25118c", "1616594039964-ae9021a400a0"],
  },
  {
    name: "Sara Khan",
    email: "sara.owner@example.com",
    phone: "0300-0000002",
    visitTimes: ["15:00", "16:00", "17:00", "18:00"],
    property: {
      title: "Three-bedroom apartment in Clifton Block 5",
      description:
        "Fourth-floor apartment a short drive from the sea. It has a bright lounge, a fitted kitchen with a breakfast counter, and three bedrooms with built-in wardrobes.\n\nThe building has two lifts, a reception desk and guards day and night.",
      propertyType: "Apartment",
      rent: 180000,
      location: "Block 5, Clifton, Karachi",
      bedrooms: 3,
      bathrooms: 3,
      area: 2000,
      amenities: ["Lift", "Covered parking", "Security guard", "Standby generator", "Fitted kitchen"],
    },
    photos: ["1545324418-cc1a3fa10c00", "1505691938895-1758d7feb511", "1556912172-45b7abe8b7e1"],
  },
  {
    name: "Usman Farooqui",
    email: "usman.owner@example.com",
    phone: "0300-0000003",
    visitTimes: ["10:00", "11:00", "12:00", "13:00"],
    property: {
      title: "Modern villa in Bahria Town Precinct 1",
      description:
        "Villa with a front lawn and a paved driveway inside the gated community. The dining area opens to the kitchen, and the family lounge gets sunlight through the day.\n\nMosque, park and shops are within walking distance. Maintenance charges are separate.",
      propertyType: "House",
      rent: 95000,
      location: "Precinct 1, Bahria Town, Karachi",
      bedrooms: 4,
      bathrooms: 5,
      area: 2450,
      amenities: ["Gated community", "Lawn", "Parking for 2 cars", "Park nearby", "Mosque nearby"],
    },
    photos: ["1600047509807-ba8f99d2cdde", "1600607687920-4e2a09cf159d", "1600210492486-724fe5c67fb0"],
  },
  {
    name: "Hina Malik",
    email: "hina.owner@example.com",
    phone: "0300-0000004",
    visitTimes: ["14:00", "15:00", "16:00"],
    property: {
      title: "Two-bedroom apartment in Gulshan-e-Iqbal",
      description:
        "Family apartment in Block 13-D with an open lounge and kitchen. Both bedrooms have balconies. University Road, schools and hospitals are a few minutes away.\n\nSweet water line and separate electricity and gas meters.",
      propertyType: "Apartment",
      rent: 65000,
      location: "Block 13-D, Gulshan-e-Iqbal, Karachi",
      bedrooms: 2,
      bathrooms: 2,
      area: 1100,
      amenities: ["Lift", "Balcony", "Bike and car parking", "Sweet water", "Separate meters"],
    },
    photos: ["1460317442991-0ec209397118", "1554995207-c18c203602cb", "1484154218962-a197022b5858"],
  },
  {
    name: "Imran Sheikh",
    email: "imran.owner@example.com",
    phone: "0300-0000005",
    visitTimes: ["12:00", "17:00", "18:00", "19:00"],
    property: {
      title: "First-floor portion in PECHS Block 2",
      description:
        "Independent first-floor portion with its own entrance. It has a lounge, three bedrooms and a separate kitchen, all freshly painted.\n\nTariq Road and Shahrah-e-Faisal are close by. Suitable for a small family.",
      propertyType: "Portion",
      rent: 110000,
      location: "Block 2, PECHS, Karachi",
      bedrooms: 3,
      bathrooms: 3,
      area: 1800,
      amenities: ["Separate entrance", "Car parking", "Separate meters", "Roof access"],
    },
    photos: ["1631679706909-1844bbd07221", "1540518614846-7eded433c457", "1552321554-5fefe8c9ef14"],
  },
  {
    name: "Nadia Siddiqui",
    email: "nadia.owner@example.com",
    phone: "0300-0000006",
    visitTimes: ["10:00", "11:00", "16:00"],
    property: {
      title: "Ground-floor portion in North Nazimabad Block H",
      description:
        "Ground-floor portion with a wide lounge, wooden flooring and large windows. Two bedrooms, a study corner and a small store room.\n\nNear Hyderi Market, with schools and parks around the corner.",
      propertyType: "Portion",
      rent: 75000,
      location: "Block H, North Nazimabad, Karachi",
      bedrooms: 2,
      bathrooms: 2,
      area: 1500,
      amenities: ["Car parking", "Store room", "Sweet water", "Market nearby"],
    },
    photos: ["1493809842364-78817add7ffb", "1502672260266-1c1ef2d93688", "1513694203232-719a280e022f"],
  },
  {
    name: "Kamran Yousuf",
    email: "kamran.owner@example.com",
    phone: "0300-0000007",
    visitTimes: ["10:00", "11:00", "12:00", "15:00"],
    property: {
      title: "Furnished office on Shahrah-e-Faisal",
      description:
        "Open-plan office with a meeting area, glass-fronted cabins, a pantry and a waiting corner. Ready to move in for a team of about 25 people.\n\nThe building has lifts, a generator and a guard at the entrance.",
      propertyType: "Office",
      rent: 250000,
      location: "Shahrah-e-Faisal, Karachi",
      bedrooms: 0,
      bathrooms: 2,
      area: 2200,
      amenities: ["Furnished", "Lift", "Standby generator", "Pantry", "Reserved parking"],
    },
    photos: ["1497366811353-6870744d04b2", "1497366216548-37526070297c", "1524758631624-e2822e304c36"],
  },
];
