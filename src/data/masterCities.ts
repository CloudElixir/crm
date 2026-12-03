import { MasterCity } from '@/types/quotation';

export interface MasterCityRecord {
  id: string | number;
  countryId?: number;
  destinationId?: string;
  destinationName?: string;
  countryName: string;
  cityName: string;
  airportCode: string;
  createdAt?: string;
}

export const INITIAL_MASTER_CITIES: MasterCityRecord[] = [
  {
    "id": 394,
    "countryId": 9,
    "countryName": "Australia",
    "cityName": "Adelaide",
    "airportCode": "ADL",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 392,
    "countryId": 9,
    "countryName": "Australia",
    "cityName": "Brisbane",
    "airportCode": "BNE",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 395,
    "countryId": 9,
    "countryName": "Australia",
    "cityName": "Cairns",
    "airportCode": "CNS",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 399,
    "countryId": 9,
    "countryName": "Australia",
    "cityName": "Canberra",
    "airportCode": "CBR",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 398,
    "countryId": 9,
    "countryName": "Australia",
    "cityName": "Darwin",
    "airportCode": "DRW",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 396,
    "countryId": 9,
    "countryName": "Australia",
    "cityName": "Gold Coast",
    "airportCode": "OOL",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 397,
    "countryId": 9,
    "countryName": "Australia",
    "cityName": "Hobart",
    "airportCode": "HBA",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 391,
    "countryId": 9,
    "countryName": "Australia",
    "cityName": "Melbourne",
    "airportCode": "MEL",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 393,
    "countryId": 9,
    "countryName": "Australia",
    "cityName": "Perth",
    "airportCode": "PER",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 390,
    "countryId": 9,
    "countryName": "Australia",
    "cityName": "Sydney",
    "airportCode": "SYD",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 520,
    "countryId": 11,
    "countryName": "Azerbaijan",
    "cityName": "Baku",
    "airportCode": "GYD",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 522,
    "countryId": 11,
    "countryName": "Azerbaijan",
    "cityName": "Gabala",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 521,
    "countryId": 11,
    "countryName": "Azerbaijan",
    "cityName": "Ganja",
    "airportCode": "GNJ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 525,
    "countryId": 11,
    "countryName": "Azerbaijan",
    "cityName": "Lankaran",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 528,
    "countryId": 11,
    "countryName": "Azerbaijan",
    "cityName": "Mingachevir",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 527,
    "countryId": 11,
    "countryName": "Azerbaijan",
    "cityName": "Nakhchivan",
    "airportCode": "NAJ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 524,
    "countryId": 11,
    "countryName": "Azerbaijan",
    "cityName": "Quba",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 615,
    "countryId": 11,
    "countryName": "Azerbaijan",
    "cityName": "Shahdag",
    "airportCode": "",
    "createdAt": "2026-11-17 11:22:43"
  },
  {
    "id": 526,
    "countryId": 11,
    "countryName": "Azerbaijan",
    "cityName": "Shamakhi",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 523,
    "countryId": 11,
    "countryName": "Azerbaijan",
    "cityName": "Sheki",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 529,
    "countryId": 11,
    "countryName": "Azerbaijan",
    "cityName": "Sumqayit",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 333,
    "countryId": 20,
    "countryName": "Bhutan",
    "cityName": "Bumthang",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 337,
    "countryId": 20,
    "countryName": "Bhutan",
    "cityName": "Haa",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 336,
    "countryId": 20,
    "countryName": "Bhutan",
    "cityName": "Jakar",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 331,
    "countryId": 20,
    "countryName": "Bhutan",
    "cityName": "Paro",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 334,
    "countryId": 20,
    "countryName": "Bhutan",
    "cityName": "Phobjikha",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 557,
    "countryId": 20,
    "countryName": "Bhutan",
    "cityName": "Phuentsholing",
    "airportCode": "",
    "createdAt": "2025-11-05 11:09:46"
  },
  {
    "id": 332,
    "countryId": 20,
    "countryName": "Bhutan",
    "cityName": "Punakha",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 338,
    "countryId": 20,
    "countryName": "Bhutan",
    "cityName": "Samdrup Jongkhar",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 330,
    "countryId": 20,
    "countryName": "Bhutan",
    "cityName": "Thimphu",
    "airportCode": "PBH",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 339,
    "countryId": 20,
    "countryName": "Bhutan",
    "cityName": "Trashigang",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 335,
    "countryId": 20,
    "countryName": "Bhutan",
    "cityName": "Trongsa",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 424,
    "countryId": 35,
    "countryName": "Canada",
    "cityName": "Calgary",
    "airportCode": "YYC",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 426,
    "countryId": 35,
    "countryName": "Canada",
    "cityName": "Edmonton",
    "airportCode": "YEG",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 427,
    "countryId": 35,
    "countryName": "Canada",
    "cityName": "Halifax",
    "airportCode": "YHZ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 422,
    "countryId": 35,
    "countryName": "Canada",
    "cityName": "Montreal",
    "airportCode": "YUL",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 425,
    "countryId": 35,
    "countryName": "Canada",
    "cityName": "Ottawa",
    "airportCode": "YOW",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 423,
    "countryId": 35,
    "countryName": "Canada",
    "cityName": "Quebec City",
    "airportCode": "YQB",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 420,
    "countryId": 35,
    "countryName": "Canada",
    "cityName": "Toronto",
    "airportCode": "YYZ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 421,
    "countryId": 35,
    "countryName": "Canada",
    "cityName": "Vancouver",
    "airportCode": "YVR",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 429,
    "countryId": 35,
    "countryName": "Canada",
    "cityName": "Victoria",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 428,
    "countryId": 35,
    "countryName": "Canada",
    "cityName": "Winnipeg",
    "airportCode": "YWG",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 570,
    "countryId": 36,
    "countryName": "China",
    "cityName": "Chengdu",
    "airportCode": "TFU",
    "createdAt": "2026-01-26 14:17:04"
  },
  {
    "id": 572,
    "countryId": 36,
    "countryName": "China",
    "cityName": "Chongqing",
    "airportCode": "CKG",
    "createdAt": "2026-01-26 14:18:22"
  },
  {
    "id": 550,
    "countryId": 36,
    "countryName": "China",
    "cityName": "Hong Kong",
    "airportCode": "HKG",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 571,
    "countryId": 36,
    "countryName": "China",
    "cityName": "Jiuzhaigou",
    "airportCode": "JZH",
    "createdAt": "2026-01-26 14:17:49"
  },
  {
    "id": 551,
    "countryId": 36,
    "countryName": "China",
    "cityName": "Macau",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 574,
    "countryId": 36,
    "countryName": "China",
    "cityName": "Shanghai",
    "airportCode": "SHA",
    "createdAt": "2026-01-26 14:19:21"
  },
  {
    "id": 573,
    "countryId": 36,
    "countryName": "China",
    "cityName": "Zhangjiajie",
    "airportCode": "DYG",
    "createdAt": "2026-01-26 14:18:56"
  },
  {
    "id": 596,
    "countryId": 50,
    "countryName": "Egypt",
    "cityName": "Alexandria",
    "airportCode": "",
    "createdAt": "2026-08-25 02:06:45"
  },
  {
    "id": 591,
    "countryId": 50,
    "countryName": "Egypt",
    "cityName": "Aswan",
    "airportCode": "",
    "createdAt": "2026-08-25 01:57:27"
  },
  {
    "id": 590,
    "countryId": 50,
    "countryName": "Egypt",
    "cityName": "Cairo",
    "airportCode": "CAI",
    "createdAt": "2026-08-25 01:56:32"
  },
  {
    "id": 594,
    "countryId": 50,
    "countryName": "Egypt",
    "cityName": "Hurghada",
    "airportCode": "HRG",
    "createdAt": "2026-08-25 02:04:03"
  },
  {
    "id": 592,
    "countryId": 50,
    "countryName": "Egypt",
    "cityName": "Luxor",
    "airportCode": "",
    "createdAt": "2026-08-25 01:57:57"
  },
  {
    "id": 593,
    "countryId": 50,
    "countryName": "Egypt",
    "cityName": "Nile",
    "airportCode": "",
    "createdAt": "2026-08-25 01:59:38"
  },
  {
    "id": 595,
    "countryId": 50,
    "countryName": "Egypt",
    "cityName": "Sharm El Sheikh",
    "airportCode": "",
    "createdAt": "2026-08-25 02:05:11"
  },
  {
    "id": 369,
    "countryId": 59,
    "countryName": "France",
    "cityName": "Aix-en-Provence",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 368,
    "countryId": 59,
    "countryName": "France",
    "cityName": "Avignon",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 364,
    "countryId": 59,
    "countryName": "France",
    "cityName": "Bordeaux",
    "airportCode": "BOD",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 367,
    "countryId": 59,
    "countryName": "France",
    "cityName": "Cannes",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 363,
    "countryId": 59,
    "countryName": "France",
    "cityName": "Lyon",
    "airportCode": "LYS",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 362,
    "countryId": 59,
    "countryName": "France",
    "cityName": "Marseille",
    "airportCode": "MRS",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 361,
    "countryId": 59,
    "countryName": "France",
    "cityName": "Nice",
    "airportCode": "NCE",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 360,
    "countryId": 59,
    "countryName": "France",
    "cityName": "Paris",
    "airportCode": "CDG",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 365,
    "countryId": 59,
    "countryName": "France",
    "cityName": "Strasbourg",
    "airportCode": "SXB",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 366,
    "countryId": 59,
    "countryName": "France",
    "cityName": "Toulouse",
    "airportCode": "TLS",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 531,
    "countryId": 63,
    "countryName": "Georgia",
    "cityName": "Batumi",
    "airportCode": "BUS",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 538,
    "countryId": 63,
    "countryName": "Georgia",
    "cityName": "Borjomi",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 533,
    "countryId": 63,
    "countryName": "Georgia",
    "cityName": "Gori",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 539,
    "countryId": 63,
    "countryName": "Georgia",
    "cityName": "Gudauri",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 532,
    "countryId": 63,
    "countryName": "Georgia",
    "cityName": "Kutaisi",
    "airportCode": "KUT",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 536,
    "countryId": 63,
    "countryName": "Georgia",
    "cityName": "Mtskheta",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 535,
    "countryId": 63,
    "countryName": "Georgia",
    "cityName": "Sighnaghi",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 537,
    "countryId": 63,
    "countryName": "Georgia",
    "cityName": "Stepantsminda",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 530,
    "countryId": 63,
    "countryName": "Georgia",
    "cityName": "Tbilisi",
    "airportCode": "TBS",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 534,
    "countryId": 63,
    "countryName": "Georgia",
    "cityName": "Telavi",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 410,
    "countryId": 64,
    "countryName": "Germany",
    "cityName": "Berlin",
    "airportCode": "BER",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 414,
    "countryId": 64,
    "countryName": "Germany",
    "cityName": "Cologne",
    "airportCode": "CGN",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 415,
    "countryId": 64,
    "countryName": "Germany",
    "cityName": "Dresden",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 413,
    "countryId": 64,
    "countryName": "Germany",
    "cityName": "Frankfurt",
    "airportCode": "FRA",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 419,
    "countryId": 64,
    "countryName": "Germany",
    "cityName": "Freiburg",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 412,
    "countryId": 64,
    "countryName": "Germany",
    "cityName": "Hamburg",
    "airportCode": "HAM",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 416,
    "countryId": 64,
    "countryName": "Germany",
    "cityName": "Heidelberg",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 411,
    "countryId": 64,
    "countryName": "Germany",
    "cityName": "Munich",
    "airportCode": "MUC",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 418,
    "countryId": 64,
    "countryName": "Germany",
    "cityName": "Nuremberg",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 417,
    "countryId": 64,
    "countryName": "Germany",
    "cityName": "Stuttgart",
    "airportCode": "STR",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 582,
    "countryId": 65,
    "countryName": "Greece",
    "cityName": "Athens",
    "airportCode": "ATH",
    "createdAt": "2026-08-20 09:38:07"
  },
  {
    "id": 584,
    "countryId": 65,
    "countryName": "Greece",
    "cityName": "Mykonos",
    "airportCode": "",
    "createdAt": "2026-08-20 09:39:11"
  },
  {
    "id": 583,
    "countryId": 65,
    "countryName": "Greece",
    "cityName": "Santorini",
    "airportCode": "JTR",
    "createdAt": "2026-08-20 09:38:46"
  },
  {
    "id": 195,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Agartala",
    "airportCode": "IXA",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 240,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Agatti",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 199,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Agra",
    "airportCode": "AGR",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 1,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Ahmedabad",
    "airportCode": "AMD",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 150,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Aizawl",
    "airportCode": "AJL",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 141,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Ajanta",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 171,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Ajmer",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 114,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Alappuzha",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 140,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Alibaug",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 3,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Alleppey",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 212,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Almora",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 36,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Along",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 176,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Alwar",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 18,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Amaravati",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 89,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Ambala",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 163,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Amritsar",
    "airportCode": "ATQ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 23,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Anantapur",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 544,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Andaman",
    "airportCode": "IXZ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 71,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Anjuna",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 27,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Araku Valley",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 609,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Assam",
    "airportCode": "GAU",
    "createdAt": "2026-11-12 12:20:52"
  },
  {
    "id": 213,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Auli",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 135,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Aurangabad",
    "airportCode": "IXU",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 203,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Ayodhya",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 112,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Badami",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 214,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Badrinath",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 70,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Baga",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 64,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Bastar",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 110,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Belur",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 102,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Bengaluru",
    "airportCode": "BLR",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 55,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Bhagalpur",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 59,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Bhilai",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 122,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Bhopal",
    "airportCode": "BHO",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 156,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Bhubaneswar",
    "airportCode": "BBI",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 76,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Bhuj",
    "airportCode": "BHJ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 173,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Bikaner",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 60,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Bilaspur",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 49,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Bodh Gaya",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 34,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Bomdila",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 69,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Calangute",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 152,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Champhai",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 226,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Chandigarh",
    "airportCode": "IXC",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 181,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Chennai",
    "airportCode": "MAA",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 147,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Cherrapunji",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 107,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Chikmagalur",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 162,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Chilika",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 29,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Chittoor",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 175,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Chittorgarh",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 145,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Churachandpur",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 598,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Cochin",
    "airportCode": "COK",
    "createdAt": "2026-10-08 12:45:18"
  },
  {
    "id": 183,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Coimbatore",
    "airportCode": "CJB",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 106,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Coorg",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 158,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Cuttack",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 92,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Dalhousie",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 227,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Daman",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 601,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Dandeli",
    "airportCode": "",
    "createdAt": "2026-10-23 11:37:27"
  },
  {
    "id": 57,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Darbhanga",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 217,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Darjeeling",
    "airportCode": "IXB",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 149,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Dawki",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 207,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Dehradun",
    "airportCode": "DED",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 100,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Deoghar",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 99,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Dhanbad",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 90,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Dharamshala",
    "airportCode": "DHM",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 555,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Dhordo",
    "airportCode": "",
    "createdAt": "2025-10-20 07:58:03"
  },
  {
    "id": 42,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Dibrugarh",
    "airportCode": "DIB",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 219,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Digha",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 154,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Dimapur",
    "airportCode": "DMU",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 35,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Dirang",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 228,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Diu",
    "airportCode": "DIU",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 63,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Durg",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 78,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Dwarka",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 142,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Ellora",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 85,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Faridabad",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 75,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Gandhinagar",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 177,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Gangtok",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 53,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Gaya",
    "airportCode": "GAY",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 83,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Gir",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 547,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Goa",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 109,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Gokarna",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 205,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Gorakhpur",
    "airportCode": "GOP",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 553,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Gujarat",
    "airportCode": "HSR",
    "createdAt": "2025-10-19 22:06:50"
  },
  {
    "id": 233,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Gulmarg",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 24,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Guntur",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 84,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Gurugram",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 38,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Guwahati",
    "airportCode": "GAU",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 124,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Gwalior",
    "airportCode": "GWL",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 47,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Hajo",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 111,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Halebidu",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 105,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Hampi",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 208,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Haridwar",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 224,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Havelock Island",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 101,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Hazaribagh",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 87,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Hisar",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 607,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Honnavar",
    "airportCode": "",
    "createdAt": "2026-11-04 10:48:56"
  },
  {
    "id": 191,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Hyderabad",
    "airportCode": "HYD",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 143,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Imphal",
    "airportCode": "IMF",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 123,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Indore",
    "airportCode": "IDR",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 30,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Itanagar",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 125,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Jabalpur",
    "airportCode": "JLR",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 61,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Jagdalpur",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 167,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Jaipur",
    "airportCode": "JAI",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 170,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Jaisalmer",
    "airportCode": "JSA",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 165,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Jalandhar",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 232,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Jammu",
    "airportCode": "IXJ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 98,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Jamshedpur",
    "airportCode": "IXW",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 204,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Jhansi",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 548,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Jim Corbett",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 169,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Jodhpur",
    "airportCode": "JDH",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 39,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Jorhat",
    "airportCode": "JRH",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 77,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Junagadh",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 196,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Kailasahar",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 25,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Kakinada",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 222,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Kalimpong",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 200,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Kanpur",
    "airportCode": "KNU",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 187,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Kanyakumari",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 243,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Karaikal",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 237,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Kargil",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 93,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Kasauli",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 235,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Katra",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 239,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Kavaratti",
    "airportCode": "AGX",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 44,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Kaziranga",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 215,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Kedarnath",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 127,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Khajuraho",
    "airportCode": "HJR",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 194,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Khammam",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 4,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Kochi",
    "airportCode": "COK",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 185,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Kodaikanal",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 153,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Kohima",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 216,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Kolkata",
    "airportCode": "CCU",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 117,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Kollam",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 159,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Konark",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 118,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Kottayam",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 115,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Kozhikode",
    "airportCode": "CCJ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 91,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Kullu",
    "airportCode": "KUU",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 121,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Kumarakom",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 19,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Kurnool",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 86,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Kurukshetra",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 554,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Kutch",
    "airportCode": "",
    "createdAt": "2025-10-20 07:57:08"
  },
  {
    "id": 179,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Lachung",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 236,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Leh",
    "airportCode": "IXL",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 138,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Lonavala",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 197,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Lucknow",
    "airportCode": "LKO",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 164,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Ludhiana",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 151,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Lunglei",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 182,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Madurai",
    "airportCode": "IXM",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 139,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Mahabaleshwar",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 188,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Mahabalipuram",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 624,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Maharashtra",
    "airportCode": "PNQ",
    "createdAt": "2026-11-25 16:42:03"
  },
  {
    "id": 244,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Mahe",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 45,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Majuli",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 13,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Manali",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 96,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Mandi",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 130,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Mandu",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 104,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Mangalore",
    "airportCode": "IXE",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 68,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Mapusa",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 66,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Margao",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 202,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Mathura",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 148,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Mawlynnong",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 94,
    "countryId": 75,
    "countryName": "India",
    "cityName": "McLeod Ganj",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 610,
    "countryId": 76,
    "countryName": "India",
    "cityName": "Meghalaya",
    "airportCode": "",
    "createdAt": "2026-11-12 12:52:00"
  },
  {
    "id": 241,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Minicoy",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 155,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Mokokchung",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 174,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Mount Abu",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 132,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Mumbai",
    "airportCode": "BOM",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 2,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Munnar",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 221,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Murshidabad",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 211,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Mussoorie",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 54,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Muzaffarpur",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 103,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Mysuru",
    "airportCode": "MYQ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 46,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Nagaon",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 630,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Nagarhole National Park",
    "airportCode": "",
    "createdAt": "2026-11-26 17:04:40"
  },
  {
    "id": 134,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Nagpur",
    "airportCode": "NAG",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 210,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Nainital",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 50,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Nalanda",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 180,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Namchi",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 136,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Nashik",
    "airportCode": "ISK",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 225,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Neil Island",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 20,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Nellore",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 230,
    "countryId": 75,
    "countryName": "India",
    "cityName": "New Delhi",
    "airportCode": "DEL",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 193,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Nizamabad",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 238,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Nubra Valley",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 556,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Odisha",
    "airportCode": "BBI",
    "createdAt": "2025-10-22 14:38:37"
  },
  {
    "id": 184,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Ooty",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 128,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Orchha",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 131,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Pachmarhi",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 234,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Pahalgam",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 82,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Palitana",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 65,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Panaji",
    "airportCode": "GOI",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 88,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Panipat",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 33,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Pasighat",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 166,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Patiala",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 48,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Patna",
    "airportCode": "PAT",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 178,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Pelling",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 80,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Porbandar",
    "airportCode": "PBD",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 223,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Port Blair",
    "airportCode": "IXZ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 201,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Prayagraj",
    "airportCode": "IXD",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 242,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Puducherry",
    "airportCode": "PNY",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 133,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Pune",
    "airportCode": "PNQ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 157,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Puri",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 172,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Pushkar",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 26,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Puttaparthi",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 62,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Raigarh",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 58,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Raipur",
    "airportCode": "RPR",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 21,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Rajahmundry",
    "airportCode": "RJA",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 51,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Rajgir",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 74,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Rajkot",
    "airportCode": "RAJ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 186,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Rameswaram",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 97,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Ranchi",
    "airportCode": "IXR",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 549,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Ranthambore",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 209,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Rishikesh",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 160,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Rourkela",
    "airportCode": "RRK",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 161,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Sambalpur",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 129,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Sanchi",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 81,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Saputara",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 56,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Sasaram",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 146,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Shillong",
    "airportCode": "SHL",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 12,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Shimla",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 137,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Shirdi",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 606,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Shivamogga",
    "airportCode": "RQY",
    "createdAt": "2026-11-03 12:40:26"
  },
  {
    "id": 43,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Silchar",
    "airportCode": "IXS",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 218,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Siliguri",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 229,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Silvassa",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 41,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Sivasagar",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 79,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Somnath",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 95,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Spiti",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 22,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Srikakulam",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 231,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Srinagar",
    "airportCode": "SXR",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 28,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Srisailam",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 220,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Sundarbans",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 72,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Surat",
    "airportCode": "STV",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 31,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Tawang",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 40,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Tezpur",
    "airportCode": "TEZ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 37,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Tezu",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 189,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Thanjavur",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 14,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Thekkady",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 113,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Thiruvananthapuram",
    "airportCode": "TRV",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 116,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Thrissur",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 190,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Tiruchirappalli",
    "airportCode": "TRZ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 16,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Tirupati",
    "airportCode": "TIR",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 5,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Trivandrum",
    "airportCode": "TRV",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 168,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Udaipur",
    "airportCode": "UDR",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 108,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Udupi",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 126,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Ujjain",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 144,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Ukhrul",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 623,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Uttar Pradesh",
    "airportCode": "",
    "createdAt": "2026-11-23 09:29:41"
  },
  {
    "id": 73,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Vadodara",
    "airportCode": "BDQ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 52,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Vaishali",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 198,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Varanasi",
    "airportCode": "VNS",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 120,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Varkala",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 67,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Vasco da Gama",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 17,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Vijayawada",
    "airportCode": "VGA",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 15,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Visakhapatnam",
    "airportCode": "VTZ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 206,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Vrindavan",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 192,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Warangal",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 119,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Wayanad",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 32,
    "countryId": 75,
    "countryName": "India",
    "cityName": "Ziro",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 6,
    "countryId": 76,
    "countryName": "Indonesia",
    "cityName": "Bali",
    "airportCode": "DPS",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 287,
    "countryId": 76,
    "countryName": "Indonesia",
    "cityName": "Bandung",
    "airportCode": "BDO",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 285,
    "countryId": 76,
    "countryName": "Indonesia",
    "cityName": "Gili Air",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 11,
    "countryId": 76,
    "countryName": "Indonesia",
    "cityName": "Gili Island",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 284,
    "countryId": 76,
    "countryName": "Indonesia",
    "cityName": "Gili Meno",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 283,
    "countryId": 76,
    "countryName": "Indonesia",
    "cityName": "Gili Trawangan",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 282,
    "countryId": 76,
    "countryName": "Indonesia",
    "cityName": "Kuta",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 290,
    "countryId": 76,
    "countryName": "Indonesia",
    "cityName": "Makassar",
    "airportCode": "UPG",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 289,
    "countryId": 76,
    "countryName": "Indonesia",
    "cityName": "Medan",
    "airportCode": "KNO",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 10,
    "countryId": 76,
    "countryName": "Indonesia",
    "cityName": "Nusa Penida",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 288,
    "countryId": 76,
    "countryName": "Indonesia",
    "cityName": "Surabaya",
    "airportCode": "SUB",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 281,
    "countryId": 76,
    "countryName": "Indonesia",
    "cityName": "Ubud",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 286,
    "countryId": 76,
    "countryName": "Indonesia",
    "cityName": "Yogyakarta",
    "airportCode": "JOG",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 386,
    "countryId": 81,
    "countryName": "Italy",
    "cityName": "Bologna",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 382,
    "countryId": 81,
    "countryName": "Italy",
    "cityName": "Florence",
    "airportCode": "FLR",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 383,
    "countryId": 81,
    "countryName": "Italy",
    "cityName": "Milan",
    "airportCode": "MXP",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 384,
    "countryId": 81,
    "countryName": "Italy",
    "cityName": "Naples",
    "airportCode": "NAP",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 388,
    "countryId": 81,
    "countryName": "Italy",
    "cityName": "Pisa",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 380,
    "countryId": 81,
    "countryName": "Italy",
    "cityName": "Rome",
    "airportCode": "FCO",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 389,
    "countryId": 81,
    "countryName": "Italy",
    "cityName": "Siena",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 385,
    "countryId": 81,
    "countryName": "Italy",
    "cityName": "Turin",
    "airportCode": "TRN",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 381,
    "countryId": 81,
    "countryName": "Italy",
    "cityName": "Venice",
    "airportCode": "VCE",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 387,
    "countryId": 81,
    "countryName": "Italy",
    "cityName": "Verona",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 406,
    "countryId": 83,
    "countryName": "Japan",
    "cityName": "Fukuoka",
    "airportCode": "FUK",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 403,
    "countryId": 83,
    "countryName": "Japan",
    "cityName": "Hiroshima",
    "airportCode": "HIJ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 408,
    "countryId": 83,
    "countryName": "Japan",
    "cityName": "Kanazawa",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 401,
    "countryId": 83,
    "countryName": "Japan",
    "cityName": "Kyoto",
    "airportCode": "KIX",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 407,
    "countryId": 83,
    "countryName": "Japan",
    "cityName": "Nagoya",
    "airportCode": "NGO",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 405,
    "countryId": 83,
    "countryName": "Japan",
    "cityName": "Nara",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 409,
    "countryId": 83,
    "countryName": "Japan",
    "cityName": "Okinawa",
    "airportCode": "OKA",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 402,
    "countryId": 83,
    "countryName": "Japan",
    "cityName": "Osaka",
    "airportCode": "KIX",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 404,
    "countryId": 83,
    "countryName": "Japan",
    "cityName": "Sapporo",
    "airportCode": "CTS",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 400,
    "countryId": 83,
    "countryName": "Japan",
    "cityName": "Tokyo",
    "airportCode": "NRT",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 619,
    "countryId": 85,
    "countryName": "Kazakhstan",
    "cityName": "Aktau",
    "airportCode": "SCO",
    "createdAt": "2026-11-17 15:28:34"
  },
  {
    "id": 616,
    "countryId": 85,
    "countryName": "Kazakhstan",
    "cityName": "Almaty",
    "airportCode": "ALA",
    "createdAt": "2026-11-17 15:25:38"
  },
  {
    "id": 617,
    "countryId": 85,
    "countryName": "Kazakhstan",
    "cityName": "Astana",
    "airportCode": "NQZ",
    "createdAt": "2026-11-17 15:26:33"
  },
  {
    "id": 620,
    "countryId": 85,
    "countryName": "Kazakhstan",
    "cityName": "Karaganda",
    "airportCode": "",
    "createdAt": "2026-11-17 15:29:21"
  },
  {
    "id": 621,
    "countryId": 85,
    "countryName": "Kazakhstan",
    "cityName": "Saty Village",
    "airportCode": "",
    "createdAt": "2026-11-17 17:21:40"
  },
  {
    "id": 618,
    "countryId": 85,
    "countryName": "Kazakhstan",
    "cityName": "Shymkent",
    "airportCode": "UAII",
    "createdAt": "2026-11-17 15:27:49"
  },
  {
    "id": 279,
    "countryId": 104,
    "countryName": "Malaysia",
    "cityName": "Cameron Highlands",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 278,
    "countryId": 104,
    "countryName": "Malaysia",
    "cityName": "Ipoh",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 275,
    "countryId": 104,
    "countryName": "Malaysia",
    "cityName": "Johor Bahru",
    "airportCode": "JHB",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 276,
    "countryId": 104,
    "countryName": "Malaysia",
    "cityName": "Kota Kinabalu",
    "airportCode": "BKI",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 271,
    "countryId": 104,
    "countryName": "Malaysia",
    "cityName": "Kuala Lumpur",
    "airportCode": "KUL",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 280,
    "countryId": 104,
    "countryName": "Malaysia",
    "cityName": "Kuantan",
    "airportCode": "KUA",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 277,
    "countryId": 104,
    "countryName": "Malaysia",
    "cityName": "Kuching",
    "airportCode": "KCH",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 274,
    "countryId": 104,
    "countryName": "Malaysia",
    "cityName": "Langkawi",
    "airportCode": "LGK",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 273,
    "countryId": 104,
    "countryName": "Malaysia",
    "cityName": "Malacca",
    "airportCode": "MKZ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 272,
    "countryId": 104,
    "countryName": "Malaysia",
    "cityName": "Penang",
    "airportCode": "PEN",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 313,
    "countryId": 105,
    "countryName": "Maldives",
    "cityName": "Addu City",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 319,
    "countryId": 105,
    "countryName": "Maldives",
    "cityName": "Baa Atoll",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 317,
    "countryId": 105,
    "countryName": "Maldives",
    "cityName": "Dhigurah",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 314,
    "countryId": 105,
    "countryName": "Maldives",
    "cityName": "Fuvahmulah",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 315,
    "countryId": 105,
    "countryName": "Maldives",
    "cityName": "Gan",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 311,
    "countryId": 105,
    "countryName": "Maldives",
    "cityName": "Hulhumale",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 312,
    "countryId": 105,
    "countryName": "Maldives",
    "cityName": "Maafushi",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 310,
    "countryId": 105,
    "countryName": "Maldives",
    "cityName": "Male",
    "airportCode": "MLE",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 316,
    "countryId": 105,
    "countryName": "Maldives",
    "cityName": "Thulusdhoo",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 318,
    "countryId": 105,
    "countryName": "Maldives",
    "cityName": "Veligandu",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 463,
    "countryId": 111,
    "countryName": "Mauritius",
    "cityName": "Belle Mare",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 467,
    "countryId": 111,
    "countryName": "Mauritius",
    "cityName": "Chamarel",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 462,
    "countryId": 111,
    "countryName": "Mauritius",
    "cityName": "Flic en Flac",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 461,
    "countryId": 111,
    "countryName": "Mauritius",
    "cityName": "Grand Baie",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 464,
    "countryId": 111,
    "countryName": "Mauritius",
    "cityName": "Le Morne",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 468,
    "countryId": 111,
    "countryName": "Mauritius",
    "cityName": "Mahébourg",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 466,
    "countryId": 111,
    "countryName": "Mauritius",
    "cityName": "Pamplemousses",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 460,
    "countryId": 111,
    "countryName": "Mauritius",
    "cityName": "Port Louis",
    "airportCode": "MRU",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 469,
    "countryId": 111,
    "countryName": "Mauritius",
    "cityName": "Rodrigues",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 465,
    "countryId": 111,
    "countryName": "Mauritius",
    "cityName": "Trou aux Biches",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 327,
    "countryId": 122,
    "countryName": "Nepal",
    "cityName": "Bandipur",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 322,
    "countryId": 122,
    "countryName": "Nepal",
    "cityName": "Bhaktapur",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 325,
    "countryId": 122,
    "countryName": "Nepal",
    "cityName": "Chitwan",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 329,
    "countryId": 122,
    "countryName": "Nepal",
    "cityName": "Dhulikhel",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 328,
    "countryId": 122,
    "countryName": "Nepal",
    "cityName": "Janakpur",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 559,
    "countryId": 122,
    "countryName": "Nepal",
    "cityName": "Jomsom",
    "airportCode": "",
    "createdAt": "2025-11-19 20:50:51"
  },
  {
    "id": 320,
    "countryId": 122,
    "countryName": "Nepal",
    "cityName": "Kathmandu",
    "airportCode": "KTM",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 324,
    "countryId": 122,
    "countryName": "Nepal",
    "cityName": "Lumbini",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 326,
    "countryId": 122,
    "countryName": "Nepal",
    "cityName": "Nagarkot",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 323,
    "countryId": 122,
    "countryName": "Nepal",
    "cityName": "Patan",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 321,
    "countryId": 122,
    "countryName": "Nepal",
    "cityName": "Pokhara",
    "airportCode": "PKR",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 440,
    "countryId": 125,
    "countryName": "New Zealand",
    "cityName": "Auckland",
    "airportCode": "AKL",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 442,
    "countryId": 125,
    "countryName": "New Zealand",
    "cityName": "Christchurch",
    "airportCode": "CHC",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 445,
    "countryId": 125,
    "countryName": "New Zealand",
    "cityName": "Dunedin",
    "airportCode": "DUD",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 449,
    "countryId": 125,
    "countryName": "New Zealand",
    "cityName": "Hamilton",
    "airportCode": "HLZ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 448,
    "countryId": 125,
    "countryName": "New Zealand",
    "cityName": "Napier",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 446,
    "countryId": 125,
    "countryName": "New Zealand",
    "cityName": "Nelson",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 441,
    "countryId": 125,
    "countryName": "New Zealand",
    "cityName": "Queenstown",
    "airportCode": "ZQN",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 444,
    "countryId": 125,
    "countryName": "New Zealand",
    "cityName": "Rotorua",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 447,
    "countryId": 125,
    "countryName": "New Zealand",
    "cityName": "Tauranga",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 443,
    "countryId": 125,
    "countryName": "New Zealand",
    "cityName": "Wellington",
    "airportCode": "WLG",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 567,
    "countryId": 129,
    "countryName": "Norway",
    "cityName": "Oslo",
    "airportCode": "OSL",
    "createdAt": "2025-12-20 13:11:25"
  },
  {
    "id": 568,
    "countryId": 129,
    "countryName": "Norway",
    "cityName": "Tromso",
    "airportCode": "TOS",
    "createdAt": "2025-12-20 13:16:15"
  },
  {
    "id": 496,
    "countryId": 130,
    "countryName": "Oman",
    "cityName": "Al Hamra",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 495,
    "countryId": 130,
    "countryName": "Oman",
    "cityName": "Bahla",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 499,
    "countryId": 130,
    "countryName": "Oman",
    "cityName": "Ibra",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 497,
    "countryId": 130,
    "countryName": "Oman",
    "cityName": "Khasab",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 490,
    "countryId": 130,
    "countryName": "Oman",
    "cityName": "Muscat",
    "airportCode": "MCT",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 492,
    "countryId": 130,
    "countryName": "Oman",
    "cityName": "Nizwa",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 498,
    "countryId": 130,
    "countryName": "Oman",
    "cityName": "Rustaq",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 491,
    "countryId": 130,
    "countryName": "Oman",
    "cityName": "Salalah",
    "airportCode": "SLL",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 494,
    "countryId": 130,
    "countryName": "Oman",
    "cityName": "Sohar",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 493,
    "countryId": 130,
    "countryName": "Oman",
    "cityName": "Sur",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 486,
    "countryId": 136,
    "countryName": "Philippines",
    "cityName": "Baguio",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 485,
    "countryId": 136,
    "countryName": "Philippines",
    "cityName": "Bohol",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 483,
    "countryId": 136,
    "countryName": "Philippines",
    "cityName": "Boracay",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 481,
    "countryId": 136,
    "countryName": "Philippines",
    "cityName": "Cebu City",
    "airportCode": "CEB",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 482,
    "countryId": 136,
    "countryName": "Philippines",
    "cityName": "Davao City",
    "airportCode": "DVO",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 489,
    "countryId": 136,
    "countryName": "Philippines",
    "cityName": "Iloilo City",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 480,
    "countryId": 136,
    "countryName": "Philippines",
    "cityName": "Manila",
    "airportCode": "MNL",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 484,
    "countryId": 136,
    "countryName": "Philippines",
    "cityName": "Palawan",
    "airportCode": "PPS",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 487,
    "countryId": 136,
    "countryName": "Philippines",
    "cityName": "Tagaytay",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 488,
    "countryId": 136,
    "countryName": "Philippines",
    "cityName": "Vigan",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 502,
    "countryId": 141,
    "countryName": "Qatar",
    "cityName": "Al Khor",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 508,
    "countryId": 141,
    "countryName": "Qatar",
    "cityName": "Al Rayyan",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 501,
    "countryId": 141,
    "countryName": "Qatar",
    "cityName": "Al Wakrah",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 503,
    "countryId": 141,
    "countryName": "Qatar",
    "cityName": "Al Zubarah",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 500,
    "countryId": 141,
    "countryName": "Qatar",
    "cityName": "Doha",
    "airportCode": "DOH",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 504,
    "countryId": 141,
    "countryName": "Qatar",
    "cityName": "Dukhan",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 506,
    "countryId": 141,
    "countryName": "Qatar",
    "cityName": "Lusail",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 509,
    "countryId": 141,
    "countryName": "Qatar",
    "cityName": "Madinat Al Shamal",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 505,
    "countryId": 141,
    "countryName": "Qatar",
    "cityName": "Mesaieed",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 507,
    "countryId": 141,
    "countryName": "Qatar",
    "cityName": "Umm Salal",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 517,
    "countryId": 151,
    "countryName": "Saudi Arabia",
    "cityName": "Abha",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 515,
    "countryId": 151,
    "countryName": "Saudi Arabia",
    "cityName": "Al Khobar",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 518,
    "countryId": 151,
    "countryName": "Saudi Arabia",
    "cityName": "Al Ula",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 514,
    "countryId": 151,
    "countryName": "Saudi Arabia",
    "cityName": "Dammam",
    "airportCode": "DMM",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 511,
    "countryId": 151,
    "countryName": "Saudi Arabia",
    "cityName": "Jeddah",
    "airportCode": "JED",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 512,
    "countryId": 151,
    "countryName": "Saudi Arabia",
    "cityName": "Mecca",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 513,
    "countryId": 151,
    "countryName": "Saudi Arabia",
    "cityName": "Medina",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 510,
    "countryId": 151,
    "countryName": "Saudi Arabia",
    "cityName": "Riyadh",
    "airportCode": "RUH",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 516,
    "countryId": 151,
    "countryName": "Saudi Arabia",
    "cityName": "Taif",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 519,
    "countryId": 151,
    "countryName": "Saudi Arabia",
    "cityName": "Yanbu",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 475,
    "countryId": 152,
    "countryName": "Seychelles",
    "cityName": "Anse Royale",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 477,
    "countryId": 152,
    "countryName": "Seychelles",
    "cityName": "Baie Lazare",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 471,
    "countryId": 152,
    "countryName": "Seychelles",
    "cityName": "Beau Vallon",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 476,
    "countryId": 152,
    "countryName": "Seychelles",
    "cityName": "Grand Anse",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 473,
    "countryId": 152,
    "countryName": "Seychelles",
    "cityName": "La Digue",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 552,
    "countryId": 154,
    "countryName": "Seychelles",
    "cityName": "Mahé",
    "airportCode": "SEZ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 472,
    "countryId": 152,
    "countryName": "Seychelles",
    "cityName": "Praslin",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 479,
    "countryId": 152,
    "countryName": "Seychelles",
    "cityName": "Silhouette Island",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 478,
    "countryId": 152,
    "countryName": "Seychelles",
    "cityName": "Takamaka",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 470,
    "countryId": 152,
    "countryName": "Seychelles",
    "cityName": "Victoria",
    "airportCode": "SEZ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 270,
    "countryId": 156,
    "countryName": "Singapore",
    "cityName": "Clementi",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 540,
    "countryId": 156,
    "countryName": "Singapore",
    "cityName": "Cruise",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 269,
    "countryId": 156,
    "countryName": "Singapore",
    "cityName": "Hougang",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 262,
    "countryId": 156,
    "countryName": "Singapore",
    "cityName": "Jurong",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 267,
    "countryId": 156,
    "countryName": "Singapore",
    "cityName": "Pasir Ris",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 266,
    "countryId": 156,
    "countryName": "Singapore",
    "cityName": "Punggol",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 263,
    "countryId": 156,
    "countryName": "Singapore",
    "cityName": "Sentosa",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 261,
    "countryId": 156,
    "countryName": "Singapore",
    "cityName": "Singapore",
    "airportCode": "SIN",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 264,
    "countryId": 156,
    "countryName": "Singapore",
    "cityName": "Tampines",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 265,
    "countryId": 156,
    "countryName": "Singapore",
    "cityName": "Woodlands",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 268,
    "countryId": 156,
    "countryName": "Singapore",
    "cityName": "Yishun",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 456,
    "countryId": 159,
    "countryName": "South Africa",
    "cityName": "Bloemfontein",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 450,
    "countryId": 159,
    "countryName": "South Africa",
    "cityName": "Cape Town",
    "airportCode": "CPT",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 452,
    "countryId": 159,
    "countryName": "South Africa",
    "cityName": "Durban",
    "airportCode": "DUR",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 458,
    "countryId": 159,
    "countryName": "South Africa",
    "cityName": "East London",
    "airportCode": "ELS",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 566,
    "countryId": 161,
    "countryName": "South Africa",
    "cityName": "George",
    "airportCode": "GRJ",
    "createdAt": "2025-12-17 16:34:44"
  },
  {
    "id": 451,
    "countryId": 159,
    "countryName": "South Africa",
    "cityName": "Johannesburg",
    "airportCode": "JNB",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 457,
    "countryId": 159,
    "countryName": "South Africa",
    "cityName": "Knysna",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 454,
    "countryId": 159,
    "countryName": "South Africa",
    "cityName": "Port Elizabeth",
    "airportCode": "PLZ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 562,
    "countryId": 161,
    "countryName": "South Africa",
    "cityName": "Pretoria",
    "airportCode": "PRY",
    "createdAt": "2025-12-17 16:31:06"
  },
  {
    "id": 455,
    "countryId": 159,
    "countryName": "South Africa",
    "cityName": "Stellenbosch",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 370,
    "countryId": 163,
    "countryName": "Spain",
    "cityName": "Barcelona",
    "airportCode": "BCN",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 376,
    "countryId": 163,
    "countryName": "Spain",
    "cityName": "Bilbao",
    "airportCode": "BIO",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 378,
    "countryId": 163,
    "countryName": "Spain",
    "cityName": "Cordoba",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 373,
    "countryId": 163,
    "countryName": "Spain",
    "cityName": "Granada",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 371,
    "countryId": 163,
    "countryName": "Spain",
    "cityName": "Madrid",
    "airportCode": "MAD",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 375,
    "countryId": 163,
    "countryName": "Spain",
    "cityName": "Malaga",
    "airportCode": "AGP",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 379,
    "countryId": 163,
    "countryName": "Spain",
    "cityName": "Salamanca",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 372,
    "countryId": 163,
    "countryName": "Spain",
    "cityName": "Seville",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 377,
    "countryId": 163,
    "countryName": "Spain",
    "cityName": "Toledo",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 374,
    "countryId": 163,
    "countryName": "Spain",
    "cityName": "Valencia",
    "airportCode": "VLC",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 307,
    "countryId": 164,
    "countryName": "Sri Lanka",
    "cityName": "Anuradhapura",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 305,
    "countryId": 164,
    "countryName": "Sri Lanka",
    "cityName": "Bentota",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 300,
    "countryId": 164,
    "countryName": "Sri Lanka",
    "cityName": "Colombo",
    "airportCode": "CMB",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 309,
    "countryId": 164,
    "countryName": "Sri Lanka",
    "cityName": "Dambulla",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 304,
    "countryId": 164,
    "countryName": "Sri Lanka",
    "cityName": "Ella",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 302,
    "countryId": 164,
    "countryName": "Sri Lanka",
    "cityName": "Galle",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 301,
    "countryId": 164,
    "countryName": "Sri Lanka",
    "cityName": "Kandy",
    "airportCode": "KDW",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 611,
    "countryId": 75,
    "countryName": "Sri Lanka",
    "cityName": "Mirissa",
    "airportCode": "",
    "createdAt": "2026-11-13 11:11:34"
  },
  {
    "id": 303,
    "countryId": 164,
    "countryName": "Sri Lanka",
    "cityName": "Nuwara Eliya",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 308,
    "countryId": 164,
    "countryName": "Sri Lanka",
    "cityName": "Polonnaruwa",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 306,
    "countryId": 164,
    "countryName": "Sri Lanka",
    "cityName": "Sigiriya",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 613,
    "countryId": 164,
    "countryName": "Sri Lanka",
    "cityName": "Trincomalee",
    "airportCode": "",
    "createdAt": "2026-11-13 17:23:24"
  },
  {
    "id": 612,
    "countryId": 164,
    "countryName": "Sri Lanka",
    "cityName": "Yala",
    "airportCode": "",
    "createdAt": "2026-11-13 17:22:55"
  },
  {
    "id": 434,
    "countryId": 171,
    "countryName": "Switzerland",
    "cityName": "Basel",
    "airportCode": "BSL",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 433,
    "countryId": 171,
    "countryName": "Switzerland",
    "cityName": "Bern",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 431,
    "countryId": 171,
    "countryName": "Switzerland",
    "cityName": "Geneva",
    "airportCode": "GVA",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 435,
    "countryId": 171,
    "countryName": "Switzerland",
    "cityName": "Interlaken",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 436,
    "countryId": 171,
    "countryName": "Switzerland",
    "cityName": "Lausanne",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 432,
    "countryId": 171,
    "countryName": "Switzerland",
    "cityName": "Lucerne",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 438,
    "countryId": 171,
    "countryName": "Switzerland",
    "cityName": "Lugano",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 439,
    "countryId": 171,
    "countryName": "Switzerland",
    "cityName": "St. Moritz",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 437,
    "countryId": 171,
    "countryName": "Switzerland",
    "cityName": "Zermatt",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 430,
    "countryId": 171,
    "countryName": "Switzerland",
    "cityName": "Zurich",
    "airportCode": "ZRH",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 248,
    "countryId": 173,
    "countryName": "Thailand",
    "cityName": "Ayutthaya",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 245,
    "countryId": 173,
    "countryName": "Thailand",
    "cityName": "Bangkok",
    "airportCode": "BKK",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 246,
    "countryId": 173,
    "countryName": "Thailand",
    "cityName": "Chiang Mai",
    "airportCode": "CNX",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 249,
    "countryId": 173,
    "countryName": "Thailand",
    "cityName": "Chiang Rai",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 251,
    "countryId": 173,
    "countryName": "Thailand",
    "cityName": "Hua Hin",
    "airportCode": "HHQ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 252,
    "countryId": 173,
    "countryName": "Thailand",
    "cityName": "Kanchanaburi",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 581,
    "countryId": 173,
    "countryName": "Thailand",
    "cityName": "Khao Sok",
    "airportCode": "",
    "createdAt": "2026-05-21 10:52:04"
  },
  {
    "id": 543,
    "countryId": 173,
    "countryName": "Thailand",
    "cityName": "Ko Samui",
    "airportCode": "USM",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 569,
    "countryId": 173,
    "countryName": "Thailand",
    "cityName": "Koh Phangan",
    "airportCode": "",
    "createdAt": "2025-12-22 18:25:33"
  },
  {
    "id": 9,
    "countryId": 173,
    "countryName": "Thailand",
    "cityName": "Krabi",
    "airportCode": "KBV",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 247,
    "countryId": 173,
    "countryName": "Thailand",
    "cityName": "Pattaya",
    "airportCode": "UTP",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 546,
    "countryId": 173,
    "countryName": "Thailand",
    "cityName": "Phi Phi Island",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 8,
    "countryId": 173,
    "countryName": "Thailand",
    "cityName": "Phuket",
    "airportCode": "HKT",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 250,
    "countryId": 173,
    "countryName": "Thailand",
    "cityName": "Sukhothai",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 589,
    "countryId": 179,
    "countryName": "Turkey",
    "cityName": "Ankara",
    "airportCode": "",
    "createdAt": "2026-08-20 09:42:43"
  },
  {
    "id": 587,
    "countryId": 179,
    "countryName": "Turkey",
    "cityName": "Antalya",
    "airportCode": "",
    "createdAt": "2026-08-20 09:42:09"
  },
  {
    "id": 586,
    "countryId": 179,
    "countryName": "Turkey",
    "cityName": "Cappadocia",
    "airportCode": "NAV",
    "createdAt": "2026-08-20 09:41:32"
  },
  {
    "id": 585,
    "countryId": 179,
    "countryName": "Turkey",
    "cityName": "Istanbul",
    "airportCode": "IST",
    "createdAt": "2026-08-20 09:40:14"
  },
  {
    "id": 588,
    "countryId": 179,
    "countryName": "Turkey",
    "cityName": "Pamukkale",
    "airportCode": "",
    "createdAt": "2026-08-20 09:42:25"
  },
  {
    "id": 542,
    "countryId": 184,
    "countryName": "United Arab Emirates",
    "cityName": "Abu Dhabi",
    "airportCode": "AUH",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 254,
    "countryId": 184,
    "countryName": "United Arab Emirates",
    "cityName": "Ajman",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 257,
    "countryId": 184,
    "countryName": "United Arab Emirates",
    "cityName": "Al Ain",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 541,
    "countryId": 184,
    "countryName": "United Arab Emirates",
    "cityName": "Dubai",
    "airportCode": "DXB",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 256,
    "countryId": 184,
    "countryName": "United Arab Emirates",
    "cityName": "Fujairah",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 259,
    "countryId": 184,
    "countryName": "United Arab Emirates",
    "cityName": "Hatta",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 260,
    "countryId": 184,
    "countryName": "United Arab Emirates",
    "cityName": "Kalba",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 255,
    "countryId": 184,
    "countryName": "United Arab Emirates",
    "cityName": "Ras Al Khaimah",
    "airportCode": "RKT",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 253,
    "countryId": 184,
    "countryName": "United Arab Emirates",
    "cityName": "Sharjah",
    "airportCode": "SHJ",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 258,
    "countryId": 184,
    "countryName": "United Arab Emirates",
    "cityName": "Umm Al Quwain",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 353,
    "countryId": 185,
    "countryName": "United Kingdom",
    "cityName": "Bath",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 359,
    "countryId": 185,
    "countryName": "United Kingdom",
    "cityName": "Brighton",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 358,
    "countryId": 185,
    "countryName": "United Kingdom",
    "cityName": "Bristol",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 355,
    "countryId": 185,
    "countryName": "United Kingdom",
    "cityName": "Cambridge",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 351,
    "countryId": 185,
    "countryName": "United Kingdom",
    "cityName": "Edinburgh",
    "airportCode": "EDI",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 357,
    "countryId": 185,
    "countryName": "United Kingdom",
    "cityName": "Liverpool",
    "airportCode": "LPL",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 350,
    "countryId": 185,
    "countryName": "United Kingdom",
    "cityName": "London",
    "airportCode": "LHR",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 352,
    "countryId": 185,
    "countryName": "United Kingdom",
    "cityName": "Manchester",
    "airportCode": "MAN",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 354,
    "countryId": 185,
    "countryName": "United Kingdom",
    "cityName": "Oxford",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 356,
    "countryId": 185,
    "countryName": "United Kingdom",
    "cityName": "York",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 348,
    "countryId": 186,
    "countryName": "United States",
    "cityName": "Boston",
    "airportCode": "BOS",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 345,
    "countryId": 186,
    "countryName": "United States",
    "cityName": "Chicago",
    "airportCode": "ORD",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 343,
    "countryId": 186,
    "countryName": "United States",
    "cityName": "Las Vegas",
    "airportCode": "LAS",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 341,
    "countryId": 186,
    "countryName": "United States",
    "cityName": "Los Angeles",
    "airportCode": "LAX",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 344,
    "countryId": 186,
    "countryName": "United States",
    "cityName": "Miami",
    "airportCode": "MIA",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 340,
    "countryId": 186,
    "countryName": "United States",
    "cityName": "New York City",
    "airportCode": "JFK",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 347,
    "countryId": 186,
    "countryName": "United States",
    "cityName": "Orlando",
    "airportCode": "MCO",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 342,
    "countryId": 186,
    "countryName": "United States",
    "cityName": "San Francisco",
    "airportCode": "SFO",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 349,
    "countryId": 186,
    "countryName": "United States",
    "cityName": "Seattle",
    "airportCode": "SEA",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 346,
    "countryId": 186,
    "countryName": "United States",
    "cityName": "Washington D.C.",
    "airportCode": "IAD",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 297,
    "countryId": 192,
    "countryName": "Vietnam",
    "cityName": "Can Tho",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 296,
    "countryId": 192,
    "countryName": "Vietnam",
    "cityName": "Da Lat",
    "airportCode": "DLI",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 292,
    "countryId": 192,
    "countryName": "Vietnam",
    "cityName": "Da Nang",
    "airportCode": "DAD",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 299,
    "countryId": 192,
    "countryName": "Vietnam",
    "cityName": "Ha Long",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 7,
    "countryId": 192,
    "countryName": "Vietnam",
    "cityName": "Hanoi",
    "airportCode": "HAN",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 291,
    "countryId": 192,
    "countryName": "Vietnam",
    "cityName": "Ho Chi Minh City",
    "airportCode": "SGN",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 293,
    "countryId": 192,
    "countryName": "Vietnam",
    "cityName": "Hoi An",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 294,
    "countryId": 192,
    "countryName": "Vietnam",
    "cityName": "Hue",
    "airportCode": "",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 295,
    "countryId": 192,
    "countryName": "Vietnam",
    "cityName": "Nha Trang",
    "airportCode": "CXR",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 298,
    "countryId": 192,
    "countryName": "Vietnam",
    "cityName": "Phu Quoc",
    "airportCode": "PQC",
    "createdAt": "2025-10-11 15:26:37"
  },
  {
    "id": 631,
    "countryId": 75,
    "destinationId": "dest-18",
    "destinationName": "Kashmir",
    "countryName": "India",
    "cityName": "Sonamarg",
    "airportCode": "SXR",
    "createdAt": "2026-12-03 12:00:00"
  },
  {
    "id": 632,
    "countryId": 75,
    "destinationId": "dest-25",
    "destinationName": "Gujarat",
    "countryName": "India",
    "cityName": "Rann of Kutch",
    "airportCode": "BHJ",
    "createdAt": "2026-12-03 12:00:00"
  },
  {
    "id": 633,
    "countryId": 75,
    "destinationId": "dest-25",
    "destinationName": "Gujarat",
    "countryName": "India",
    "cityName": "Statue of Unity",
    "airportCode": "STV",
    "createdAt": "2026-12-03 12:00:00"
  },
  {
    "id": 634,
    "countryId": 76,
    "destinationId": "dest-2",
    "destinationName": "Indonesia",
    "countryName": "Indonesia",
    "cityName": "Jakarta",
    "airportCode": "CGK",
    "createdAt": "2026-12-03 12:00:00"
  },
  {
    "id": 635,
    "countryId": 76,
    "destinationId": "dest-2",
    "destinationName": "Indonesia",
    "countryName": "Indonesia",
    "cityName": "Seminyak",
    "airportCode": "DPS",
    "createdAt": "2026-12-03 12:00:00"
  },
  {
    "id": 636,
    "countryId": 129,
    "destinationId": "dest-30",
    "destinationName": "Norway",
    "countryName": "Norway",
    "cityName": "Bergen",
    "airportCode": "BGO",
    "createdAt": "2026-12-03 12:00:00"
  },
  {
    "id": 637,
    "countryId": 129,
    "destinationId": "dest-30",
    "destinationName": "Norway",
    "countryName": "Norway",
    "cityName": "Flam",
    "airportCode": "FLM",
    "createdAt": "2026-12-03 12:00:00"
  },
  {
    "id": 638,
    "countryId": 129,
    "destinationId": "dest-30",
    "destinationName": "Norway",
    "countryName": "Norway",
    "cityName": "Stavanger",
    "airportCode": "SVG",
    "createdAt": "2026-12-03 12:00:00"
  },
  {
    "id": 639,
    "countryId": 129,
    "destinationId": "dest-30",
    "destinationName": "Norway",
    "countryName": "Norway",
    "cityName": "Trondheim",
    "airportCode": "TRD",
    "createdAt": "2026-12-03 12:00:00"
  },
  {
    "id": 640,
    "countryId": 65,
    "destinationId": "dest-39",
    "destinationName": "Greece",
    "countryName": "Greece",
    "cityName": "Crete",
    "airportCode": "HER",
    "createdAt": "2026-12-03 12:00:00"
  },
  {
    "id": 641,
    "countryId": 65,
    "destinationId": "dest-39",
    "destinationName": "Greece",
    "countryName": "Greece",
    "cityName": "Rhodes",
    "airportCode": "RHO",
    "createdAt": "2026-12-03 12:00:00"
  },
  {
    "id": 642,
    "countryId": 65,
    "destinationId": "dest-39",
    "destinationName": "Greece",
    "countryName": "Greece",
    "cityName": "Thessaloniki",
    "airportCode": "SKG",
    "createdAt": "2026-12-03 12:00:00"
  },
  {
    "id": 643,
    "countryId": 36,
    "destinationId": "dest-33",
    "destinationName": "China",
    "countryName": "China",
    "cityName": "Beijing",
    "airportCode": "PEK",
    "createdAt": "2026-12-03 12:00:00"
  },
  {
    "id": 644,
    "countryId": 36,
    "destinationId": "dest-33",
    "destinationName": "China",
    "countryName": "China",
    "cityName": "Guilin",
    "airportCode": "KWL",
    "createdAt": "2026-12-03 12:00:00"
  },
  {
    "id": 645,
    "countryId": 36,
    "destinationId": "dest-33",
    "destinationName": "China",
    "countryName": "China",
    "cityName": "Xi'an",
    "airportCode": "XIY",
    "createdAt": "2026-12-03 12:00:00"
  }
];

export const INITIAL_MASTER_COUNTRIES: { name: string; count: number }[] = [
  {
    "name": "Australia",
    "count": 10
  },
  {
    "name": "Azerbaijan",
    "count": 11
  },
  {
    "name": "Bhutan",
    "count": 11
  },
  {
    "name": "Canada",
    "count": 10
  },
  {
    "name": "China",
    "count": 7
  },
  {
    "name": "Egypt",
    "count": 7
  },
  {
    "name": "France",
    "count": 10
  },
  {
    "name": "Georgia",
    "count": 10
  },
  {
    "name": "Germany",
    "count": 10
  },
  {
    "name": "Greece",
    "count": 3
  },
  {
    "name": "India",
    "count": 255
  },
  {
    "name": "Indonesia",
    "count": 13
  },
  {
    "name": "Italy",
    "count": 10
  },
  {
    "name": "Japan",
    "count": 10
  },
  {
    "name": "Kazakhstan",
    "count": 6
  },
  {
    "name": "Malaysia",
    "count": 10
  },
  {
    "name": "Maldives",
    "count": 10
  },
  {
    "name": "Mauritius",
    "count": 10
  },
  {
    "name": "Nepal",
    "count": 11
  },
  {
    "name": "New Zealand",
    "count": 10
  },
  {
    "name": "Norway",
    "count": 2
  },
  {
    "name": "Oman",
    "count": 10
  },
  {
    "name": "Philippines",
    "count": 10
  },
  {
    "name": "Qatar",
    "count": 10
  },
  {
    "name": "Saudi Arabia",
    "count": 10
  },
  {
    "name": "Seychelles",
    "count": 10
  },
  {
    "name": "Singapore",
    "count": 11
  },
  {
    "name": "South Africa",
    "count": 10
  },
  {
    "name": "Spain",
    "count": 10
  },
  {
    "name": "Sri Lanka",
    "count": 13
  },
  {
    "name": "Switzerland",
    "count": 10
  },
  {
    "name": "Thailand",
    "count": 14
  },
  {
    "name": "Turkey",
    "count": 5
  },
  {
    "name": "United Arab Emirates",
    "count": 10
  },
  {
    "name": "United Kingdom",
    "count": 10
  },
  {
    "name": "United States",
    "count": 10
  },
  {
    "name": "Vietnam",
    "count": 10
  }
];

const COUNTRY_DEST_LINK_MAP: Record<string, { destinationId: string; destinationName: string }> = {
  australia: { destinationId: 'dest-31', destinationName: 'Australia' },
  azerbaijan: { destinationId: 'dest-11', destinationName: 'Azerbaijan' },
  bhutan: { destinationId: 'dest-24', destinationName: 'Bhutan' },
  egypt: { destinationId: 'dest-41', destinationName: 'Egypt' },
  france: { destinationId: 'dest-34', destinationName: 'France' },
  greece: { destinationId: 'dest-39', destinationName: 'Greece' },
  indonesia: { destinationId: 'dest-2', destinationName: 'Indonesia' },
  italy: { destinationId: 'dest-9', destinationName: 'Italy' },
  japan: { destinationId: 'dest-38', destinationName: 'Japan' },
  kazakhstan: { destinationId: 'dest-46', destinationName: 'Kazakhstan' },
  malaysia: { destinationId: 'dest-3', destinationName: 'Malaysia' },
  maldives: { destinationId: 'dest-8', destinationName: 'Maldives' },
  mauritius: { destinationId: 'dest-10', destinationName: 'Mauritius' },
  nepal: { destinationId: 'dest-28', destinationName: 'Nepal' },
  'new zealand': { destinationId: 'dest-36', destinationName: 'New Zealand' },
  norway: { destinationId: 'dest-30', destinationName: 'Norway' },
  oman: { destinationId: 'dest-14', destinationName: 'Oman' },
  philippines: { destinationId: 'dest-27', destinationName: 'Philippines' },
  qatar: { destinationId: 'dest-37', destinationName: 'Qatar' },
  seychelles: { destinationId: 'dest-22', destinationName: 'Seychelles' },
  singapore: { destinationId: 'dest-4', destinationName: 'Singapore' },
  'south africa': { destinationId: 'dest-29', destinationName: 'South Africa' },
  'sri lanka': { destinationId: 'dest-15', destinationName: 'Sri Lanka' },
  switzerland: { destinationId: 'dest-35', destinationName: 'Switzerland' },
  thailand: { destinationId: 'dest-6', destinationName: 'Thailand' },
  turkey: { destinationId: 'dest-40', destinationName: 'Turkey' },
  'united arab emirates': { destinationId: 'dest-7', destinationName: 'UAE' },
  uae: { destinationId: 'dest-7', destinationName: 'UAE' },
  vietnam: { destinationId: 'dest-5', destinationName: 'Vietnam' },
};

const CITY_HUB_DEST_LINK_MAP: Record<string, { destinationId: string; destinationName: string }> = {
  'port blair': { destinationId: 'dest-13', destinationName: 'Andaman Island' },
  'havelock island': { destinationId: 'dest-13', destinationName: 'Andaman Island' },
  'neil island': { destinationId: 'dest-13', destinationName: 'Andaman Island' },
  andaman: { destinationId: 'dest-13', destinationName: 'Andaman Island' },
  guwahati: { destinationId: 'dest-45', destinationName: 'Assam' },
  kaziranga: { destinationId: 'dest-45', destinationName: 'Assam' },
  majuli: { destinationId: 'dest-45', destinationName: 'Assam' },
  jorhat: { destinationId: 'dest-45', destinationName: 'Assam' },
  dibrugarh: { destinationId: 'dest-45', destinationName: 'Assam' },
  goa: { destinationId: 'dest-23', destinationName: 'Goa' },
  panaji: { destinationId: 'dest-23', destinationName: 'Goa' },
  calangute: { destinationId: 'dest-23', destinationName: 'Goa' },
  baga: { destinationId: 'dest-23', destinationName: 'Goa' },
  anjuna: { destinationId: 'dest-23', destinationName: 'Goa' },
  ahmedabad: { destinationId: 'dest-25', destinationName: 'Gujarat' },
  dwarka: { destinationId: 'dest-25', destinationName: 'Gujarat' },
  somnath: { destinationId: 'dest-25', destinationName: 'Gujarat' },
  gir: { destinationId: 'dest-25', destinationName: 'Gujarat' },
  'rann of kutch': { destinationId: 'dest-25', destinationName: 'Gujarat' },
  'statue of unity': { destinationId: 'dest-25', destinationName: 'Gujarat' },
  vadodara: { destinationId: 'dest-25', destinationName: 'Gujarat' },
  bhuj: { destinationId: 'dest-25', destinationName: 'Gujarat' },
  shimla: { destinationId: 'dest-16', destinationName: 'Himachal' },
  manali: { destinationId: 'dest-16', destinationName: 'Himachal' },
  dharamshala: { destinationId: 'dest-16', destinationName: 'Himachal' },
  dalhousie: { destinationId: 'dest-16', destinationName: 'Himachal' },
  kullu: { destinationId: 'dest-16', destinationName: 'Himachal' },
  spiti: { destinationId: 'dest-16', destinationName: 'Himachal' },
  bengaluru: { destinationId: 'dest-21', destinationName: 'Karnataka' },
  bangalore: { destinationId: 'dest-21', destinationName: 'Karnataka' },
  mysuru: { destinationId: 'dest-21', destinationName: 'Karnataka' },
  mysore: { destinationId: 'dest-21', destinationName: 'Karnataka' },
  coorg: { destinationId: 'dest-21', destinationName: 'Karnataka' },
  chikmagalur: { destinationId: 'dest-21', destinationName: 'Karnataka' },
  hampi: { destinationId: 'dest-21', destinationName: 'Karnataka' },
  gokarna: { destinationId: 'dest-21', destinationName: 'Karnataka' },
  mangalore: { destinationId: 'dest-21', destinationName: 'Karnataka' },
  udupi: { destinationId: 'dest-21', destinationName: 'Karnataka' },
  badami: { destinationId: 'dest-21', destinationName: 'Karnataka' },
  belur: { destinationId: 'dest-21', destinationName: 'Karnataka' },
  dandeli: { destinationId: 'dest-21', destinationName: 'Karnataka' },
  srinagar: { destinationId: 'dest-18', destinationName: 'Kashmir' },
  gulmarg: { destinationId: 'dest-18', destinationName: 'Kashmir' },
  pahalgam: { destinationId: 'dest-18', destinationName: 'Kashmir' },
  sonamarg: { destinationId: 'dest-18', destinationName: 'Kashmir' },
  leh: { destinationId: 'dest-18', destinationName: 'Kashmir' },
  kochi: { destinationId: 'dest-1', destinationName: 'Kerala' },
  munnar: { destinationId: 'dest-1', destinationName: 'Kerala' },
  alleppey: { destinationId: 'dest-1', destinationName: 'Kerala' },
  thekkady: { destinationId: 'dest-1', destinationName: 'Kerala' },
  wayanad: { destinationId: 'dest-1', destinationName: 'Kerala' },
  kumarakom: { destinationId: 'dest-1', destinationName: 'Kerala' },
  thiruvananthapuram: { destinationId: 'dest-1', destinationName: 'Kerala' },
  mumbai: { destinationId: 'dest-47', destinationName: 'Maharashtra' },
  lonavala: { destinationId: 'dest-47', destinationName: 'Maharashtra' },
  mahabaleshwar: { destinationId: 'dest-47', destinationName: 'Maharashtra' },
  pune: { destinationId: 'dest-47', destinationName: 'Maharashtra' },
  aurangabad: { destinationId: 'dest-47', destinationName: 'Maharashtra' },
  shillong: { destinationId: 'dest-43', destinationName: 'Meghalaya' },
  cherrapunji: { destinationId: 'dest-43', destinationName: 'Meghalaya' },
  dawki: { destinationId: 'dest-43', destinationName: 'Meghalaya' },
  mawlynnong: { destinationId: 'dest-43', destinationName: 'Meghalaya' },
  'new delhi': { destinationId: 'dest-48', destinationName: 'New Delhi' },
  gangtok: { destinationId: 'dest-17', destinationName: 'North East' },
  lachung: { destinationId: 'dest-17', destinationName: 'North East' },
  pelling: { destinationId: 'dest-17', destinationName: 'North East' },
  tawang: { destinationId: 'dest-17', destinationName: 'North East' },
  bhubaneswar: { destinationId: 'dest-44', destinationName: 'Odisha' },
  puri: { destinationId: 'dest-44', destinationName: 'Odisha' },
  konark: { destinationId: 'dest-44', destinationName: 'Odisha' },
  chilika: { destinationId: 'dest-44', destinationName: 'Odisha' },
  ooty: { destinationId: 'dest-32', destinationName: 'Ooty' },
  jaipur: { destinationId: 'dest-19', destinationName: 'Rajasthan' },
  udaipur: { destinationId: 'dest-19', destinationName: 'Rajasthan' },
  jodhpur: { destinationId: 'dest-19', destinationName: 'Rajasthan' },
  jaisalmer: { destinationId: 'dest-19', destinationName: 'Rajasthan' },
  bikaner: { destinationId: 'dest-19', destinationName: 'Rajasthan' },
  pushkar: { destinationId: 'dest-19', destinationName: 'Rajasthan' },
  'mount abu': { destinationId: 'dest-19', destinationName: 'Rajasthan' },
  ranthambore: { destinationId: 'dest-19', destinationName: 'Rajasthan' },
  chennai: { destinationId: 'dest-42', destinationName: 'Tamil Nadu' },
  madurai: { destinationId: 'dest-42', destinationName: 'Tamil Nadu' },
  coimbatore: { destinationId: 'dest-42', destinationName: 'Tamil Nadu' },
  kodaikanal: { destinationId: 'dest-42', destinationName: 'Tamil Nadu' },
  kanyakumari: { destinationId: 'dest-42', destinationName: 'Tamil Nadu' },
  mahabalipuram: { destinationId: 'dest-42', destinationName: 'Tamil Nadu' },
  rameswaram: { destinationId: 'dest-42', destinationName: 'Tamil Nadu' },
  agra: { destinationId: 'dest-26', destinationName: 'Uttar Pradesh' },
  varanasi: { destinationId: 'dest-26', destinationName: 'Uttar Pradesh' },
  lucknow: { destinationId: 'dest-26', destinationName: 'Uttar Pradesh' },
  ayodhya: { destinationId: 'dest-26', destinationName: 'Uttar Pradesh' },
  mathura: { destinationId: 'dest-26', destinationName: 'Uttar Pradesh' },
  prayagraj: { destinationId: 'dest-26', destinationName: 'Uttar Pradesh' },
  nainital: { destinationId: 'dest-12', destinationName: 'Uttarakhand' },
  mussoorie: { destinationId: 'dest-12', destinationName: 'Uttarakhand' },
  dehradun: { destinationId: 'dest-12', destinationName: 'Uttarakhand' },
  rishikesh: { destinationId: 'dest-12', destinationName: 'Uttarakhand' },
  haridwar: { destinationId: 'dest-12', destinationName: 'Uttarakhand' },
  'jim corbett': { destinationId: 'dest-12', destinationName: 'Uttarakhand' },
  auli: { destinationId: 'dest-12', destinationName: 'Uttarakhand' },
  'hong kong': { destinationId: 'dest-20', destinationName: 'Hong Kong' },
  macau: { destinationId: 'dest-20', destinationName: 'Hong Kong' },
  beijing: { destinationId: 'dest-33', destinationName: 'China' },
  shanghai: { destinationId: 'dest-33', destinationName: 'China' },
  chengdu: { destinationId: 'dest-33', destinationName: 'China' },
  chongqing: { destinationId: 'dest-33', destinationName: 'China' },
  jiuzhaigou: { destinationId: 'dest-33', destinationName: 'China' },
  zhangjiajie: { destinationId: 'dest-33', destinationName: 'China' },
  guilin: { destinationId: 'dest-33', destinationName: 'China' },
  "xi'an": { destinationId: 'dest-33', destinationName: 'China' },
};

function resolveCityDefaultDestMeta(
  cityName: string,
  countryName: string
): { destinationId?: string; destinationName?: string } {
  const countryKey = stripDiacritics(countryName || '');
  const singleCountry = COUNTRY_DEST_LINK_MAP[countryKey];
  if (singleCountry) return singleCountry;
  const cityKey = stripDiacritics(cityName || '');
  return CITY_HUB_DEST_LINK_MAP[cityKey] || {};
}

export function toMasterCityEntity(record: MasterCityRecord): MasterCity {
  const inferred = resolveCityDefaultDestMeta(record.cityName, record.countryName);
  return {
    id: `city-${record.id}`,
    countryId: record.countryId,
    destinationId:
      record.destinationId !== undefined ? String(record.destinationId) : inferred.destinationId,
    destinationName: record.destinationName || inferred.destinationName,
    name: record.cityName,
    country: record.countryName,
    airportCode: (record.airportCode || '').toUpperCase(),
    createdAt: record.createdAt || '2025-10-11 15:26:37',
  };
}

export function fromMasterCityEntity(city: MasterCity): MasterCityRecord {
  return {
    id: city.id,
    countryId: city.countryId,
    destinationId: city.destinationId,
    destinationName: city.destinationName,
    countryName: city.country,
    cityName: city.name,
    airportCode: (city.airportCode || '').toUpperCase(),
    createdAt: city.createdAt,
  };
}

export function normalizeCityDedupKey(name: string, country: string = ''): string {
  const cleanName = stripDiacritics(name || '').replace(/\s+/g, ' ');
  const cleanCountry = stripDiacritics(country || '').replace(/\s+/g, ' ');
  return `${cleanName}::${cleanCountry}`;
}

export function deduplicateMasterCities(cities: MasterCity[]): MasterCity[] {
  const deduped: MasterCity[] = [];
  const indexById = new Map<string, number>();
  const indexByKey = new Map<string, number>();

  for (const item of cities) {
    if (!item || !item.name) continue;
    const cleanName = item.name.trim().replace(/\s+/g, ' ');
    if (!cleanName) continue;
    const cleanCountry = (item.country || 'India').trim().replace(/\s+/g, ' ');
    const cleanCode = (item.airportCode || '').trim().toUpperCase();
    const inferred = resolveCityDefaultDestMeta(cleanName, cleanCountry);
    const prepared: MasterCity = {
      ...item,
      name: cleanName,
      country: cleanCountry,
      airportCode: cleanCode,
      destinationId: item.destinationId?.trim() || inferred.destinationId,
      destinationName: item.destinationName?.trim() || inferred.destinationName,
    };

    const idKey = String(prepared.id || '').trim();
    const key = normalizeCityDedupKey(prepared.name, prepared.country);
    const existingIdx =
      (idKey ? indexById.get(idKey) : undefined) ?? indexByKey.get(key);

    if (existingIdx !== undefined) {
      const existing = deduped[existingIdx];
      deduped[existingIdx] = {
        ...existing,
        ...prepared,
        airportCode: prepared.airportCode || existing.airportCode,
        countryId: prepared.countryId ?? existing.countryId,
        destinationId: prepared.destinationId || existing.destinationId,
        destinationName: prepared.destinationName || existing.destinationName,
      };
    } else {
      const nextIdx = deduped.length;
      deduped.push(prepared);
      if (idKey) indexById.set(idKey, nextIdx);
      indexByKey.set(key, nextIdx);
    }
  }

  return deduped;
}

export const INITIAL_MASTER_CITY_ENTITIES: MasterCity[] = deduplicateMasterCities(
  INITIAL_MASTER_CITIES.map(toMasterCityEntity)
);

export function mergeWithInitialMasterCities(stored: MasterCity[]): MasterCity[] {
  if (!Array.isArray(stored) || stored.length === 0) {
    return INITIAL_MASTER_CITY_ENTITIES;
  }
  const cleanedStored = deduplicateMasterCities(stored);
  const existingKeys = new Set(
    cleanedStored.map((c) => normalizeCityDedupKey(c.name, c.country))
  );
  const missingInitial = INITIAL_MASTER_CITY_ENTITIES.filter(
    (initC) => !existingKeys.has(normalizeCityDedupKey(initC.name, initC.country))
  );
  return deduplicateMasterCities([...cleanedStored, ...missingInitial]);
}

function stripDiacritics(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export function getCitiesByCountry(
  countryName: string,
  cities: MasterCityRecord[] = INITIAL_MASTER_CITIES
): MasterCityRecord[] {
  const target = stripDiacritics(countryName || '');
  if (!target) return cities;
  return cities.filter((c) => stripDiacritics(c.countryName) === target);
}

export function searchCities(
  query: string,
  countryFilter?: string,
  cities: MasterCityRecord[] = INITIAL_MASTER_CITIES
): MasterCityRecord[] {
  const pool = countryFilter ? getCitiesByCountry(countryFilter, cities) : cities;
  const q = stripDiacritics(query || '');
  if (!q) return pool;
  return pool.filter((c) => {
    const city = stripDiacritics(c.cityName);
    const country = stripDiacritics(c.countryName);
    const code = (c.airportCode || '').toLowerCase();
    return city.includes(q) || country.includes(q) || code.includes(q);
  });
}

export function formatCityWithAirport(city: Pick<MasterCityRecord, 'cityName' | 'airportCode'>): string {
  const code = (city.airportCode || '').trim().toUpperCase();
  return code ? `${city.cityName} (${code})` : city.cityName;
}
