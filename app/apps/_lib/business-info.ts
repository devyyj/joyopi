// 사업자 정보 — 모든 앱 페이지가 이 상수 하나를 가져다 쓴다. (docs/03_앱_스토어_페이지.md 3장)
// 값이 null인 항목은 화면에 줄 자체가 나오지 않는다. 여기만 고치면 모든 페이지에 반영된다.
// 값의 원본: 사업자등록증·영문 사업자등록증명·통신판매업 신고증.
// 주소·전화는 사이트에 싣지 않는다(2026-12-09 결정): 사이트에서 직접 파는 것이 없어 전자상거래법 제10조
// 사이버몰 표시 의무 대상이 아니다. 예외는 쌤케줄 일본어 처리방침의 住所(일본 개인정보보호법 공표 사항)뿐이다.

export interface BusinessInfoData {
  nameKo: string;
  nameEn: string;
  representative: string;
  /** 영문 사업자등록증명의 대표자 표기 */
  representativeEn: string;
  registrationNumber: string;
  /** 통신판매업 신고번호 (신고증) */
  mailOrderNumber: string | null;
  /** 영문 사업장 주소(영문 사업자등록증명 표기에서 동·호수를 뺀 것). 쌤케줄 일본어 처리방침에서만 쓴다 */
  addressEn: string;
  email: string;
  /** 개인정보 보호책임자 */
  privacyOfficer: string;
  privacyOfficerEn: string;
}

export const BUSINESS_INFO: BusinessInfoData = {
  nameKo: '조요피',
  nameEn: 'JOYOPI',
  representative: '조영용',
  representativeEn: 'JO YOUNGYONG',
  registrationNumber: '180-21-02731',
  mailOrderNumber: '제 2026-용인처인-02193 호',
  addressEn: '11 Nageun-ro, Cheoin-gu, Yongin-si, Gyeonggi-do, 17046, Republic of Korea',
  email: 'hello@joyopi.com',
  privacyOfficer: '조영용',
  privacyOfficerEn: 'JO YOUNGYONG',
};

export const CONTACT_EMAIL = BUSINESS_INFO.email;
