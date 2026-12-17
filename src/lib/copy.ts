import type { Language } from '../shared/types.ts';

export const STUDENT_COPY: Record<
  Language,
  {
    toggleLabel: string;
    heading: string;
    subheading: string;
    eligibilityPending: string;
    campusFilterLabel: string;
    allCampuses: string;
    aliasLabel: string;
    aliasPlaceholder: string;
    availableMeals: string;
    mealsLeft: (n: number) => string;
    noMealsLeft: string;
    claimButton: string;
    claiming: string;
    myVouchersHeading: string;
    noVouchersYet: string;
    openVoucher: string;
    statusActive: string;
    statusRedeemed: string;
    statusExpired: string;
    voucherTitle: string;
    voucherSubtitle: string;
    manualCodeLabel: string;
    copyCode: string;
    copied: string;
    refreshQr: string;
    rotatingIn: (sec: number) => string;
    expiresIn: (min: number, sec: number) => string;
    offlineNotice: string;
    backToMeals: string;
    pickupAt: string;
    redeemedSuccess: string;
    expiredNotice: string;
  }
> = {
  en: {
    toggleLabel: 'Hausa',
    heading: 'Claim a sponsored campus meal',
    subheading:
      'No Bitcoin wallet needed. Pick an available funded meal below to get a rotating QR voucher for the canteen counter.',
    eligibilityPending:
      'Your student eligibility is awaiting admin approval. Ask an admin to approve the demo student account on /admin.',
    campusFilterLabel: 'Filter by campus',
    allCampuses: 'All campuses',
    aliasLabel: 'Student name or matric alias (for kitchen handover)',
    aliasPlaceholder: 'e.g. Amina · BUK/22/CSC',
    availableMeals: 'Funded meals ready to claim',
    mealsLeft: (n: number) => `${n} funded ${n === 1 ? 'meal' : 'meals'} left`,
    noMealsLeft: 'Pool empty — awaiting sponsor',
    claimButton: 'Claim meal voucher',
    claiming: 'Issuing voucher...',
    myVouchersHeading: 'Your claimed vouchers',
    noVouchersYet: 'You have not claimed a voucher yet. Select any funded meal above.',
    openVoucher: 'Open QR voucher',
    statusActive: 'Active',
    statusRedeemed: 'Redeemed',
    statusExpired: 'Expired',
    voucherTitle: 'Campus meal voucher',
    voucherSubtitle: 'Show this QR code or manual code at the pickup counter. QR rotates automatically.',
    manualCodeLabel: 'Manual fallback code',
    copyCode: 'Copy code',
    copied: 'Copied',
    refreshQr: 'Rotate QR now',
    rotatingIn: (sec: number) => `QR rotates in ${sec}s`,
    expiresIn: (min: number, sec: number) => `Voucher expires in ${min}m ${String(sec).padStart(2, '0')}s`,
    offlineNotice: 'Offline mode: showing cached voucher code. Kitchen can still verify your manual code.',
    backToMeals: 'Back to student meals',
    pickupAt: 'Pickup counter',
    redeemedSuccess: 'Handover confirmed by kitchen. Enjoy your meal!',
    expiredNotice: 'This voucher expired before handover. Claim a fresh meal if pools remain.',
  },
  ha: {
    toggleLabel: 'English',
    heading: 'Karɓi tallafin abinci a harabar jami’a',
    subheading:
      'Ba a buƙatar walat ɗin Bitcoin. Zaɓi abincin da mai tallafi ya riga ya biya domin samun lambar QR mai sauyawa.',
    eligibilityPending:
      'Ana jiran amincewar mai kula da shafi kafin ka karɓi bauca. Duba shafin /admin don amincewa.',
    campusFilterLabel: 'Zaɓi harabar jami’a',
    allCampuses: 'Dukkan harabobi',
    aliasLabel: 'Sunan ɗalibi ko lambar rajista (don karɓa a kicin)',
    aliasPlaceholder: 'misali: Amina · BUK/22/CSC',
    availableMeals: 'Abincin da ke da kuɗi a shirye',
    mealsLeft: (n: number) => `Abinci ${n} ya rage`,
    noMealsLeft: 'Kuɗin ya ƙare — ana jiran mai tallafi',
    claimButton: 'Karɓi baucar abinci',
    claiming: 'Ana fitar da bauca...',
    myVouchersHeading: 'Baucocinka da aka karɓa',
    noVouchersYet: 'Ba ka karɓi bauca ba tukuna. Zaɓi wani abinci daga sama.',
    openVoucher: 'Buɗe lambar QR',
    statusActive: 'Yana aiki',
    statusRedeemed: 'An karɓi abinci',
    statusExpired: 'Lokaci ya ƙare',
    voucherTitle: 'Baucar abincin ɗalibi',
    voucherSubtitle: 'Nuna wannan QR ko lambar hannu a wurin karɓa. Lambar QR tana sabuntawa da kanta.',
    manualCodeLabel: 'Lambar hannu (idan babu intanet)',
    copyCode: 'Kwafi lamba',
    copied: 'An kwafa',
    refreshQr: 'Sabunta QR yanzu',
    rotatingIn: (sec: number) => `QR zai sauya nan da ${sec}s`,
    expiresIn: (min: number, sec: number) => `Bauca zai ƙare a ${min}m ${String(sec).padStart(2, '0')}s`,
    offlineNotice: 'Babu intanet: ana nuna baucar da aka ajiye. Mai sayarwa zai iya duba lambar hannu.',
    backToMeals: 'Koma jerin abinci',
    pickupAt: 'Wurin karɓa',
    redeemedSuccess: 'Mai sayarwa ya tabbatar da bayar da abinci. A ci lafiya!',
    expiredNotice: 'Wannan bauca ya ƙare kafin a karɓa. Za ka iya sake karɓar wani idan akwai saura.',
  },
};
