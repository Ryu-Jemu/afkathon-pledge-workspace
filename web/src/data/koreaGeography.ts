export type ProvinceId =
  | "ALL"
  | "seoul"
  | "gyeonggi"
  | "incheon"
  | "chungnam"
  | "daegu";

export type ActiveProvinceId = Exclude<ProvinceId, "ALL">;

export interface SubDistrictPin {
  region: string;
  shortLabel: string;
  fullLabel: string;
  /** Anchor coordinate on the 440x540 zoomed SVG canvas */
  anchorX: number;
  anchorY: number;
  /** Callout pill position in percentage (0..100) */
  pillX: number;
  pillY: number;
  /** SVG path inside the zoomed 440x540 canvas */
  polygonPath: string;
  labelX: number;
  labelY: number;
}

export interface ProvinceMeta {
  id: ActiveProvinceId;
  name: string;
  shortName: string;
  zoneLabel: string;
  regions: string[];
  /** Anchor on 440x540 national map */
  nationalAnchorX: number;
  nationalAnchorY: number;
  /** Callout pill on national map (percentage) */
  nationalPillX: number;
  nationalPillY: number;
  /** Sub-district detail map data */
  zoomSubtitle: string;
  contextPolygons: Array<{
    id: string;
    d: string;
    fill?: string;
    dashed?: boolean;
  }>;
  riverPaths: string[];
  contextLabels: Array<{ text: string; x: number; y: number }>;
  subDistricts: SubDistrictPin[];
}

export const PROVINCE_LIST: ProvinceMeta[] = [
  {
    id: "seoul",
    name: "서울특별시",
    shortName: "서울",
    zoneLabel: "수도권",
    regions: ["서울 서초"],
    nationalAnchorX: 162,
    nationalAnchorY: 132,
    nationalPillX: 25,
    nationalPillY: 13,
    zoomSubtitle: "한강 이남 핵심 자치구 · 서초구 공약 74건 수록",
    contextPolygons: [
      // Outer Seoul metropolitan boundary
      {
        id: "seoul-outer",
        d: "M122 206 L154 166 L192 140 L236 126 L278 134 L314 156 L346 188 L368 232 L364 278 L348 318 L324 352 L286 382 L242 396 L198 386 L156 368 L114 342 L86 306 L74 264 L90 228 Z",
        fill: "#F3F1EC",
      },
      // Subtle northern/western/eastern gu dividers
      {
        id: "seoul-gangbuk-div",
        d: "M154 166 L204 228 L254 218 L278 134 M204 228 L194 272 M254 218 L276 266 M314 156 L296 244 L368 232",
        fill: "none",
        dashed: true,
      },
      // Gangnam / Songpa / Dongjak southern context dividers
      {
        id: "seoul-gangnam-div",
        d: "M114 342 L176 298 L206 312 M272 288 L324 352 M296 276 L348 318",
        fill: "none",
        dashed: true,
      },
    ],
    riverPaths: [
      // Han River flowing east to west across Seoul
      "M62 246 C108 258, 152 278, 198 282 C242 286, 286 268, 332 252 C354 244, 376 238, 396 232",
    ],
    contextLabels: [
      { text: "은평·종로", x: 186, y: 188 },
      { text: "노원·성북", x: 274, y: 186 },
      { text: "마포·용산", x: 184, y: 248 },
      { text: "한강", x: 122, y: 268 },
      { text: "동작·관악", x: 158, y: 342 },
      { text: "강남구", x: 282, y: 318 },
      { text: "송파·강동", x: 332, y: 294 },
    ],
    subDistricts: [
      {
        region: "서울 서초",
        shortLabel: "서초구",
        fullLabel: "서울특별시 서초구",
        anchorX: 234,
        anchorY: 364,
        pillX: 68,
        pillY: 82,
        polygonPath:
          "M204 284 L254 280 L268 308 L286 352 L264 388 L226 392 L202 364 L194 316 Z",
        labelX: 234,
        labelY: 336,
      },
    ],
  },
  {
    id: "gyeonggi",
    name: "경기도",
    shortName: "경기",
    zoneLabel: "수도권",
    regions: ["경기 하남", "경기 양평", "경기 수원"],
    nationalAnchorX: 188,
    nationalAnchorY: 146,
    nationalPillX: 77,
    nationalPillY: 23,
    zoomSubtitle: "세부 시·군을 누르면 하남시·양평군·수원시별로 바로 비교합니다",
    contextPolygons: [
      // Gyeonggi-do authentic wrap around Seoul
      {
        id: "gg-outer",
        d: "M122 126 L168 86 L216 74 L268 92 L316 122 L352 162 L386 206 L396 266 L372 324 L334 374 L288 418 L236 446 L176 448 L128 424 L104 382 L112 332 L92 292 L82 246 L94 196 L78 164 Z",
        fill: "#F2F0EB",
      },
      // Seoul enclave inside Gyeonggi
      {
        id: "gg-seoul-enclave",
        d: "M142 204 L172 184 L208 186 L228 206 L222 238 L194 252 L156 248 L138 228 Z",
        fill: "#FBF9F6",
        dashed: true,
      },
      // Internal sub-regional lines (North / East / South)
      {
        id: "gg-dividers",
        d: "M122 126 L184 184 M216 74 L228 192 M228 206 L282 188 M156 248 L134 312 M222 238 L256 312 M134 368 L288 418",
        fill: "none",
        dashed: true,
      },
    ],
    riverPaths: [
      // Han River + Bukhangang + Namhangang
      "M76 196 C116 206, 152 218, 194 222 C226 226, 256 232, 286 236 C322 244, 354 276, 386 312",
      "M286 236 C296 198, 308 162, 324 128",
    ],
    contextLabels: [
      { text: "파주·고양", x: 136, y: 156 },
      { text: "포천·가평", x: 266, y: 144 },
      { text: "서울", x: 182, y: 222 },
      { text: "성남·용인", x: 248, y: 332 },
      { text: "이천·여주", x: 322, y: 356 },
      { text: "화성·평택", x: 224, y: 422 },
    ],
    subDistricts: [
      {
        region: "경기 하남",
        shortLabel: "하남시",
        fullLabel: "경기도 하남시",
        anchorX: 234,
        anchorY: 222,
        pillX: 23,
        pillY: 24,
        polygonPath:
          "M228 214 L256 210 L268 232 L262 258 L236 262 L222 244 Z",
        labelX: 245,
        labelY: 244,
      },
      {
        region: "경기 양평",
        shortLabel: "양평군",
        fullLabel: "경기도 양평군",
        anchorX: 334,
        anchorY: 212,
        pillX: 78,
        pillY: 20,
        polygonPath:
          "M278 210 L328 196 L378 218 L384 268 L354 294 L302 288 L272 256 Z",
        labelX: 330,
        labelY: 252,
      },
      {
        region: "경기 수원",
        shortLabel: "수원시",
        fullLabel: "경기도 수원시",
        anchorX: 174,
        anchorY: 346,
        pillX: 24,
        pillY: 79,
        polygonPath:
          "M164 302 L202 298 L216 322 L204 352 L172 354 L156 328 Z",
        labelX: 186,
        labelY: 328,
      },
    ],
  },
  {
    id: "incheon",
    name: "인천광역시",
    shortName: "인천",
    zoneLabel: "수도권",
    regions: ["인천 남동"],
    nationalAnchorX: 124,
    nationalAnchorY: 136,
    nationalPillX: 16,
    nationalPillY: 29,
    zoomSubtitle: "강화·영종·본토 권역 · 남동구 공약 41건 수록",
    contextPolygons: [
      // Ganghwa Island (north-west)
      {
        id: "ic-ganghwa",
        d: "M104 114 L154 96 L192 114 L198 158 L174 194 L126 196 L98 164 Z",
        fill: "#F3F1EC",
      },
      // Yeongjong Island (west)
      {
        id: "ic-yeongjong",
        d: "M82 252 L134 236 L176 254 L168 292 L120 302 L78 282 Z",
        fill: "#F3F1EC",
      },
      // Incheon Mainland (Seo-gu, Gyeyang, Bupyeong, Jung/Dong/Michuhol, Yeonsu)
      {
        id: "ic-mainland",
        d: "M204 188 L266 178 L314 198 L334 244 L344 306 L338 372 L292 396 L242 404 L208 380 L198 334 L212 288 L194 242 Z",
        fill: "#F3F1EC",
      },
      // District boundary lines
      {
        id: "ic-dividers",
        d: "M194 242 L314 238 M266 178 L272 284 M212 288 L334 286 M242 404 L254 328",
        fill: "none",
        dashed: true,
      },
    ],
    riverPaths: [
      // Ara Waterway / coastal channel hint
      "M192 212 C236 208, 280 206, 326 204",
    ],
    contextLabels: [
      { text: "강화군", x: 148, y: 152 },
      { text: "영종도", x: 126, y: 274 },
      { text: "서구·계양", x: 256, y: 218 },
      { text: "부평·미추홀", x: 252, y: 282 },
      { text: "연수·송도", x: 234, y: 368 },
      { text: "서해", x: 108, y: 382 },
    ],
    subDistricts: [
      {
        region: "인천 남동",
        shortLabel: "남동구",
        fullLabel: "인천광역시 남동구",
        anchorX: 312,
        anchorY: 358,
        pillX: 75,
        pillY: 80,
        polygonPath:
          "M264 294 L328 292 L342 332 L334 374 L288 382 L262 346 Z",
        labelX: 300,
        labelY: 336,
      },
    ],
  },
  {
    id: "chungnam",
    name: "충청남도",
    shortName: "충남",
    zoneLabel: "충청권",
    regions: ["충남 계룡"],
    nationalAnchorX: 152,
    nationalAnchorY: 236,
    nationalPillX: 17,
    nationalPillY: 49,
    zoomSubtitle: "충남 내륙·대전 인접 권역 · 계룡시 공약 60건 수록",
    contextPolygons: [
      // Chungnam authentic silhouette with Taean Peninsula & Anmyeondo
      {
        id: "cn-outer",
        d: "M126 146 L168 134 L214 114 L274 118 L314 148 L322 194 L310 242 L334 274 L352 324 L334 376 L284 398 L224 404 L172 396 L142 358 L128 308 L112 262 L76 232 L68 188 L98 164 Z",
        fill: "#F3F1EC",
      },
      // Anmyeondo island
      {
        id: "cn-anmyeon",
        d: "M96 254 L108 262 L106 304 L92 312 L86 278 Z",
        fill: "#F3F1EC",
      },
      // Daejeon & Sejong eastern context
      {
        id: "cn-daejeon-context",
        d: "M314 238 L352 246 L372 288 L368 336 L338 352 L322 322 L310 282 Z",
        fill: "#FBF9F6",
        dashed: true,
      },
      // Internal sub-region lines
      {
        id: "cn-dividers",
        d: "M214 114 L232 236 M126 146 L232 236 L310 242 M232 236 L224 344 L284 398",
        fill: "none",
        dashed: true,
      },
    ],
    riverPaths: [
      // Geumgang River curve
      "M356 236 C312 252, 268 276, 224 316 C196 342, 168 372, 146 394",
    ],
    contextLabels: [
      { text: "천안·아산", x: 266, y: 162 },
      { text: "서산·태안", x: 118, y: 198 },
      { text: "홍성·예산", x: 178, y: 248 },
      { text: "공주·부여", x: 224, y: 310 },
      { text: "보령·서천", x: 158, y: 356 },
      { text: "논산", x: 274, y: 374 },
      { text: "대전", x: 348, y: 300 },
    ],
    subDistricts: [
      {
        region: "충남 계룡",
        shortLabel: "계룡시",
        fullLabel: "충청남도 계룡시",
        anchorX: 302,
        anchorY: 338,
        pillX: 76,
        pillY: 80,
        polygonPath:
          "M274 298 L308 294 L322 318 L312 344 L282 346 L268 324 Z",
        labelX: 295,
        labelY: 322,
      },
    ],
  },
  {
    id: "daegu",
    name: "대구광역시",
    shortName: "대구",
    zoneLabel: "영남권",
    regions: ["대구 본청", "대구 달성"],
    nationalAnchorX: 296,
    nationalAnchorY: 292,
    nationalPillX: 80,
    nationalPillY: 56,
    zoomSubtitle: "도심권(본청 63건)과 달성군(80건)을 나눠서 바로 비교합니다",
    contextPolygons: [
      // Northern Gunwi-gun (incorporated into Daegu Metro)
      {
        id: "dg-gunwi",
        d: "M186 92 L248 76 L318 92 L344 134 L318 176 L256 184 L198 168 L174 132 Z",
        fill: "#F3F1EC",
      },
      // Outer Daegu + neighboring Gyeongbuk soft context ring
      {
        id: "dg-context",
        d: "M126 196 L198 168 L318 176 L354 226 L342 296 L308 358 L254 422 L196 446 L138 416 L108 356 L106 276 Z",
        fill: "#F5F3F0",
      },
    ],
    riverPaths: [
      // Nakdong River curving west & south of Daegu
      "M118 176 C142 224, 152 278, 146 334 C142 378, 156 416, 174 456",
      // Geumho River flowing east to west into Nakdong
      "M356 232 C304 238, 252 242, 198 250 C176 254, 156 264, 146 274",
    ],
    contextLabels: [
      { text: "군위군", x: 256, y: 136 },
      { text: "금호강", x: 318, y: 224 },
      { text: "낙동강", x: 118, y: 312 },
      { text: "경산 방면", x: 356, y: 294 },
      { text: "청도 방면", x: 306, y: 404 },
    ],
    subDistricts: [
      {
        region: "대구 본청",
        shortLabel: "대구 본청",
        fullLabel: "대구광역시 본청 (도심권)",
        anchorX: 282,
        anchorY: 208,
        pillX: 76,
        pillY: 22,
        polygonPath:
          "M188 198 L254 188 L322 204 L334 256 L308 308 L254 318 L202 298 L178 248 Z",
        labelX: 256,
        labelY: 262,
      },
      {
        region: "대구 달성",
        shortLabel: "달성군",
        fullLabel: "대구광역시 달성군",
        anchorX: 162,
        anchorY: 392,
        pillX: 24,
        pillY: 85,
        polygonPath:
          "M132 248 L178 248 L202 298 L254 318 L272 356 L246 416 L196 436 L144 408 L118 352 L120 288 Z",
        labelX: 188,
        labelY: 356,
      },
    ],
  },
];

export const PROVINCE_BY_ID: Record<ActiveProvinceId, ProvinceMeta> =
  PROVINCE_LIST.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<ActiveProvinceId, ProvinceMeta>
  );

export function getProvinceForRegion(region: string): ActiveProvinceId | null {
  for (const prov of PROVINCE_LIST) {
    if (prov.regions.includes(region)) return prov.id;
  }
  return null;
}

export function regionMatchesSelection(
  region: string,
  selectedProvince: ProvinceId,
  selectedRegion: string
): boolean {
  if (selectedRegion !== "ALL") {
    return region === selectedRegion;
  }
  if (selectedProvince !== "ALL") {
    const meta = PROVINCE_BY_ID[selectedProvince];
    return meta ? meta.regions.includes(region) : true;
  }
  return true;
}

/**
 * Detailed National South Korea Map Paths (viewBox 0 0 440 540)
 * Cartographically faithful provincial/metropolitan boundaries + major islands + Dokdo inset.
 */
export interface NationalProvinceShape {
  id: string;
  label: string;
  activeProvinceId?: ActiveProvinceId;
  paths: string[];
  labelX?: number;
  labelY?: number;
}

export const NATIONAL_PROVINCE_SHAPES: NationalProvinceShape[] = [
  {
    id: "gangwon",
    label: "강원",
    paths: [
      "M192 52 L222 44 L250 48 L272 68 L294 102 L314 138 L328 172 L308 184 L276 178 L246 172 L222 156 L206 132 L192 104 L182 78 Z",
    ],
    labelX: 254,
    labelY: 118,
  },
  {
    id: "gyeonggi",
    label: "경기",
    activeProvinceId: "gyeonggi",
    paths: [
      "M128 96 L154 74 L176 58 L192 52 L182 78 L192 104 L206 132 L222 156 L214 184 L188 196 L156 196 L132 184 L122 162 L126 138 L118 118 Z",
    ],
  },
  {
    id: "incheon",
    label: "인천",
    activeProvinceId: "incheon",
    paths: [
      // Mainland Incheon
      "M116 122 L134 118 L142 138 L134 152 L118 148 Z",
      // Ganghwa Island
      "M98 114 L114 110 L118 126 L104 130 Z",
      // Yeongjong & Ongjin islands
      "M96 136 L110 134 L112 146 L98 148 Z",
      "M94 158 C94 154 102 154 104 158 C104 162 96 164 94 158 Z",
    ],
  },
  {
    id: "seoul",
    label: "서울",
    activeProvinceId: "seoul",
    paths: [
      "M148 122 L166 116 L180 126 L176 142 L158 146 L144 136 Z",
    ],
  },
  {
    id: "chungbuk",
    label: "충북",
    paths: [
      "M214 184 L222 156 L246 172 L276 178 L272 206 L252 232 L236 264 L212 268 L200 242 L206 212 L188 196 Z",
    ],
    labelX: 234,
    labelY: 214,
  },
  {
    id: "chungnam",
    label: "충남",
    activeProvinceId: "chungnam",
    paths: [
      // Chungnam mainland with Taean Peninsula
      "M132 184 L156 196 L188 196 L206 212 L200 242 L212 268 L194 284 L166 286 L138 274 L122 252 L114 226 L98 214 L94 196 L114 188 Z",
      // Anmyeondo
      "M102 228 L110 232 L108 250 L100 250 Z",
    ],
  },
  {
    id: "sejong",
    label: "세종",
    paths: ["M180 218 L194 216 L198 232 L186 238 L176 230 Z"],
  },
  {
    id: "daejeon",
    label: "대전",
    paths: ["M186 244 L202 242 L206 260 L192 266 L182 256 Z"],
  },
  {
    id: "gyeongbuk",
    label: "경북",
    paths: [
      // Mainland Gyeongbuk with Homigot Peninsula
      "M276 178 L308 184 L328 172 L342 208 L348 252 L356 284 L362 294 L348 308 L330 318 L296 322 L262 312 L236 282 L236 264 L252 232 L272 206 Z",
    ],
    labelX: 306,
    labelY: 236,
  },
  {
    id: "daegu",
    label: "대구",
    activeProvinceId: "daegu",
    paths: [
      // Daegu metropolitan area (with northern Gunwi + southwest Dalseong)
      "M284 268 L306 266 L316 284 L310 306 L288 318 L272 308 L276 286 Z",
    ],
  },
  {
    id: "jeonbuk",
    label: "전북",
    paths: [
      "M138 274 L166 286 L194 284 L212 268 L236 264 L236 282 L234 314 L218 342 L182 350 L142 346 L122 326 L112 314 L126 296 Z",
    ],
    labelX: 176,
    labelY: 318,
  },
  {
    id: "ulsan",
    label: "울산",
    paths: ["M330 318 L348 308 L354 334 L338 348 L322 336 Z"],
  },
  {
    id: "busan",
    label: "부산",
    paths: ["M312 356 L338 348 L342 368 L322 384 L302 374 Z"],
  },
  {
    id: "gyeongnam",
    label: "경남",
    paths: [
      "M236 282 L262 312 L296 322 L330 318 L322 336 L338 348 L312 356 L302 374 L282 392 L248 398 L226 382 L218 342 L234 314 Z",
      // Geoje Island
      "M282 396 L296 392 L300 410 L284 414 Z",
      // Namhae Island
      "M240 404 L256 402 L258 416 L242 418 Z",
    ],
    labelX: 274,
    labelY: 362,
  },
  {
    id: "jeonnam",
    label: "전남",
    paths: [
      // Mainland Jeonnam with ria coast peninsulas
      "M122 326 L142 346 L182 350 L218 342 L226 382 L218 414 L196 428 L178 416 L166 436 L140 434 L120 422 L106 396 L102 364 L112 344 Z",
      // Jindo Island
      "M100 426 L116 424 L118 438 L102 440 Z",
      // Wando Island
      "M144 442 L158 440 L160 452 L144 454 Z",
      // Sinan islands cluster
      "M86 386 L96 384 L96 398 L86 398 Z",
    ],
    labelX: 162,
    labelY: 396,
  },
  {
    id: "gwangju",
    label: "광주",
    paths: ["M148 364 L168 362 L172 376 L154 380 L144 372 Z"],
  },
  {
    id: "jeju",
    label: "제주",
    paths: [
      "M116 496 C116 482 142 474 170 476 C196 478 206 490 198 504 C188 516 148 518 128 510 C118 506 116 502 116 496 Z",
      // Udo
      "M208 486 C208 482 214 482 214 486 C214 490 208 490 208 486 Z",
    ],
    labelX: 158,
    labelY: 500,
  },
];

export const NATIONAL_RIVER_PATHS: string[] = [
  // Han River
  "M136 130 C162 134, 186 138, 212 134 C232 128, 250 116, 266 96",
  // Geumgang
  "M138 272 C164 260, 184 248, 204 252 C218 256, 224 274, 226 290",
  // Nakdong River
  "M292 184 C282 218, 280 256, 282 298 C284 334, 294 358, 314 374",
];
