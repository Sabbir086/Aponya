export interface OperationalZone {
  id: string;
  name_bn: string;
  name_en: string;
  coverage_bn: string;
  coverage_en: string;
  svgPath: string;
  labelX: number;
  labelY: number;
}

export const DHAKA_OPERATIONAL_ZONES: OperationalZone[] = [
  {
    id: "zone_01",
    name_bn: "উত্তরা ও বিমানবন্দর",
    name_en: "Uttara & Airport",
    coverage_bn: "উত্তরা, দক্ষিণখান, বিমানবন্দর",
    coverage_en: "Uttara sectors, Dakshinkhan, Airport",
    svgPath: "M110,24 L230,24 L250,90 L185,112 L100,88 Z",
    labelX: 174,
    labelY: 68,
  },
  {
    id: "zone_02",
    name_bn: "মিরপুর ও পল্লবী",
    name_en: "Mirpur & Pallabi",
    coverage_bn: "মিরপুর ১-১৪, পল্লবী, কাফরুল",
    coverage_en: "Mirpur 1-14, Pallabi, Kafrul",
    svgPath: "M48,96 L100,88 L175,115 L155,192 L58,185 Z",
    labelX: 112,
    labelY: 145,
  },
  {
    id: "zone_03",
    name_bn: "গুলশান, বনানী ও বাড্ডা",
    name_en: "Gulshan, Banani & Badda",
    coverage_bn: "গুলশান, বনানী, বারিধারা, বাড্ডা",
    coverage_en: "Gulshan, Banani, Baridhara, Badda",
    svgPath: "M175,115 L250,90 L292,165 L235,205 L165,192 Z",
    labelX: 226,
    labelY: 152,
  },
  {
    id: "zone_04",
    name_bn: "ধানমন্ডি ও মোহাম্মদপুর",
    name_en: "Dhanmondi & Mohammadpur",
    coverage_bn: "ধানমন্ডি, মোহাম্মদপুর, আদাবর",
    coverage_en: "Dhanmondi, Mohammadpur, Adabor",
    svgPath: "M58,185 L155,192 L158,266 L84,274 L46,232 Z",
    labelX: 105,
    labelY: 230,
  },
  {
    id: "zone_05",
    name_bn: "তেজগাঁও, ফার্মগেট ও রমনা",
    name_en: "Tejgaon, Farmgate & Ramna",
    coverage_bn: "তেজগাঁও, ফার্মগেট, রমনা, শাহবাগ",
    coverage_en: "Tejgaon, Farmgate, Ramna, Shahbagh",
    svgPath: "M155,192 L228,204 L222,268 L158,266 Z",
    labelX: 192,
    labelY: 232,
  },
  {
    id: "zone_06",
    name_bn: "মতিঝিল, রামপুরা ও খিলগাঁও",
    name_en: "Motijheel, Rampura & Khilgaon",
    coverage_bn: "মতিঝিল, রামপুরা, খিলগাঁও, বাসাবো",
    coverage_en: "Motijheel, Rampura, Khilgaon, Bashabo",
    svgPath: "M228,204 L295,172 L322,258 L244,282 L222,268 Z",
    labelX: 268,
    labelY: 232,
  },
  {
    id: "zone_07",
    name_bn: "পুরান ঢাকা ও লালবাগ",
    name_en: "Old Dhaka & Lalbagh",
    coverage_bn: "লালবাগ, চকবাজার, কোতোয়ালি, ওয়ারী",
    coverage_en: "Lalbagh, Chawkbazar, Kotwali, Wari",
    svgPath: "M84,274 L158,266 L222,268 L228,334 L126,342 Z",
    labelX: 162,
    labelY: 304,
  },
  {
    id: "zone_08",
    name_bn: "যাত্রাবাড়ী, শ্যামপুর ও ডেমরা",
    name_en: "Jatrabari, Shyampur & Demra",
    coverage_bn: "যাত্রাবাড়ী, শ্যামপুর, ডেমরা, কদমতলী",
    coverage_en: "Jatrabari, Shyampur, Demra, Kadamtali",
    svgPath: "M222,268 L322,258 L338,342 L228,334 Z",
    labelX: 278,
    labelY: 302,
  },
];
