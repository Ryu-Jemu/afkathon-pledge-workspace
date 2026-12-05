import {
  PROVINCE_LIST,
  type ActiveProvinceId,
  type ProvinceId,
} from "@/data/koreaGeography";
import type { PledgeItem } from "@/types/pledge";

export interface AgeGroupProfile {
  id: "youth_student" | "young_adult" | "middle_adult" | "senior";
  label: string;
  ageRange: string;
  focusCategories: string[];
  keywords: string[];
  ruleSummary: string;
}

export interface UserPersona {
  regionInput: string;
  age: number | null;
  matchedProvince: ProvinceId;
  matchedRegion: string;
  ageGroup: AgeGroupProfile | null;
  regionMatchNote: string;
}

const AGE_GROUPS: AgeGroupProfile[] = [
  {
    id: "youth_student",
    label: "청소년·학생",
    ageRange: "18세 이하",
    focusCategories: ["교육·행정", "문화·체육·관광", "교통·도로"],
    keywords: ["학교", "학생", "청소년", "교육", "도서관", "통학", "체육", "공원"],
    ruleSummary: "교육·문화·통학 분야 및 학교·청소년 키워드 우선 표시",
  },
  {
    id: "young_adult",
    label: "청년층",
    ageRange: "19~34세",
    focusCategories: ["경제·일자리", "도시·주거", "교통·도로"],
    keywords: ["청년", "일자리", "창업", "취업", "주거", "주택", "전세", "교통", "철도", "지하철"],
    ruleSummary: "일자리·주거·교통 분야 및 청년·창업·출퇴근 키워드 우선 표시",
  },
  {
    id: "middle_adult",
    label: "중장년·경제활동층",
    ageRange: "35~64세",
    focusCategories: ["교통·도로", "복지·돌봄", "경제·일자리", "도시·주거"],
    keywords: ["보육", "돌봄", "소상공인", "기업", "출퇴근", "주차", "도로", "재개발", "육아", "가족"],
    ruleSummary: "교통·돌봄·경제·주거 분야 및 보육·소상공인·생활기반 키워드 우선 표시",
  },
  {
    id: "senior",
    label: "어르신·시니어",
    ageRange: "65세 이상",
    focusCategories: ["복지·돌봄", "환경·안전", "교통·도로"],
    keywords: ["어르신", "노인", "경로", "의료", "건강", "병원", "돌봄", "안전", "복지", "버스"],
    ruleSummary: "복지·안전·이동 분야 및 어르신·의료·돌봄 키워드 우선 표시",
  },
];

export function resolveAgeGroup(age: number | null): AgeGroupProfile | null {
  if (age === null || Number.isNaN(age) || age < 1 || age > 120) return null;
  if (age <= 18) return AGE_GROUPS[0];
  if (age <= 34) return AGE_GROUPS[1];
  if (age <= 64) return AGE_GROUPS[2];
  return AGE_GROUPS[3];
}

export function matchRegionInput(rawInput: string): {
  province: ProvinceId;
  region: string;
  note: string;
} {
  const cleaned = rawInput.trim().replace(/\s+/g, " ");
  if (!cleaned) {
    return { province: "ALL", region: "ALL", note: "" };
  }

  // Exact or substring match against the 8 municipalities
  const municipalityRules: Array<{
    tokens: string[];
    province: ActiveProvinceId;
    region: string;
  }> = [
    { tokens: ["서초", "서초구"], province: "seoul", region: "서울 서초" },
    { tokens: ["하남", "하남시"], province: "gyeonggi", region: "경기 하남" },
    { tokens: ["양평", "양평군"], province: "gyeonggi", region: "경기 양평" },
    { tokens: ["수원", "수원시"], province: "gyeonggi", region: "경기 수원" },
    { tokens: ["남동", "남동구"], province: "incheon", region: "인천 남동" },
    { tokens: ["계룡", "계룡시"], province: "chungnam", region: "충남 계룡" },
    { tokens: ["달성", "달성군"], province: "daegu", region: "대구 달성" },
    { tokens: ["대구 본청", "대구시청", "대구 중구", "대구 수성", "대구 달서", "대구 동구", "대구 서구", "대구 남구", "대구 북구"], province: "daegu", region: "대구 본청" },
  ];

  for (const rule of municipalityRules) {
    if (rule.tokens.some((tok) => cleaned.includes(tok))) {
      return {
        province: rule.province,
        region: rule.region,
        note: `입력한 '${cleaned}'을(를) 수록 지자체 '${rule.region}'으로 연결했습니다.`,
      };
    }
  }

  // Province-level match
  for (const prov of PROVINCE_LIST) {
    if (
      cleaned.includes(prov.shortName) ||
      cleaned.includes(prov.name)
    ) {
      return {
        province: prov.id,
        region: "ALL",
        note: `입력한 '${cleaned}'을(를) '${prov.name}' 권역(${prov.regions.join("·")})으로 연결했습니다.`,
      };
    }
  }

  return {
    province: "ALL",
    region: "ALL",
    note: `'${cleaned}'은(는) 현재 공개 데이터 8개 지자체 외 지역입니다. 전국 607건 전체를 기준으로 나이 맞춤 비교를 제공합니다.`,
  };
}

/** Deterministic relevance score (0..100) for sorting/tagging based on entered age group. */
export function getPersonaRelevance(
  pledge: PledgeItem,
  ageGroup: AgeGroupProfile | null
): { matched: boolean; score: number; reason: string } {
  if (!ageGroup) {
    return { matched: false, score: 0, reason: "" };
  }

  const text = `${pledge.title} ${pledge.raw_text} ${pledge.department}`;
  const catMatch = ageGroup.focusCategories.includes(pledge.category);
  const hitKeywords = ageGroup.keywords.filter((kw) => text.includes(kw));

  let score = 0;
  if (catMatch) score += 50;
  score += Math.min(50, hitKeywords.length * 20);

  if (score >= 50) {
    const reasons: string[] = [];
    if (catMatch) reasons.push(`분야(${pledge.category})`);
    if (hitKeywords.length > 0)
      reasons.push(`키워드(${hitKeywords.slice(0, 2).join("·")})`);
    return {
      matched: true,
      score,
      reason: `${ageGroup.label} 관련 · ${reasons.join(" + ")}`,
    };
  }

  return { matched: false, score, reason: "" };
}
