import type {
  AnnouncementItem,
  AppSettings,
  BannerItem,
  EarnTask,
  SupportLinkItem,
  TutorialItem,
} from '../types';

export const DEFAULT_SETTINGS: AppSettings = {
  buyRateBdt: 135,
  sellRateBdt: 120,
  minBuyUsdt: 5,
  minSellUsdt: 5,
  referralBonusPts: 50,
  referralCommissionPct: 5,
  dailyCheckInPts: 25,
  chanceCostPts: 100,
  merchantNagad: '01700000000',
  merchantBkash: '01800000000',
  merchantUpay: '01900000000',
  bkashEnabled: true,
  nagadEnabled: true,
  upayEnabled: true,
  minDepositBdt: 700,
  minWithdrawBdt: 100,
  depositInstructions:
    'Send money to the official merchant number below and submit the exact Transaction ID.',
  buyComingSoon: true,
  buyBonusPct: 4,
  minBuyBdt: 700,
  maxBuyBdt: 999999,
  usdtBscAddress: '',
  supportEmail: 'support@firstpay.app',
  supportTelegram: 'https://t.me/firstpay_support',
  siteTagline: 'Earn • Redeem • Grow',
  siteNotice: '',
  inviteLinkUrl: '',
  totalEarningBdt: 0,
  totalPoints: 0,
};

export const DEFAULT_BANNERS: BannerItem[] = [
  {
    id: 'bnr_1',
    kicker: 'Reward Center',
    title: 'Claim Daily Check-In Rewards',
    description: 'Check in every day to collect bonus points and unlock free chances.',
    ctaLabel: 'Claim Now',
    targetPage: 'earn',
    theme: 'trophy',
    active: true,
    sortOrder: 1,
  },
  {
    id: 'bnr_2',
    kicker: 'Invite Friends',
    title: 'Grow Your Referral Team',
    description: 'Share your invite code and earn bonus points when friends join.',
    ctaLabel: 'Invite Team',
    targetPage: 'team',
    theme: 'team',
    active: true,
    sortOrder: 2,
  },
  {
    id: 'bnr_3',
    kicker: 'Purchase Orders',
    title: 'Earn 4% Fixed Task Rewards',
    description: 'Complete verified bKash, Nagad, or Upay purchase tasks safely.',
    ctaLabel: 'Open Tasks',
    targetPage: 'rewards',
    theme: 'bonus',
    active: true,
    sortOrder: 3,
  },
];

export const DEFAULT_TUTORIALS: TutorialItem[] = [
  {
    id: 'tut_1',
    title: 'How to Complete a Task',
    subtitle: 'Step-by-step guide to completing purchase order tasks.',
    category: 'bkash',
    duration: '02:30',
    videoUrl: '',
    thumbnailUrl: '',
    slot: 1,
    steps: [
      'Open the Task Market tab and choose an available task.',
      'Send the exact amount using the displayed bKash, Nagad, or Upay number.',
      'Paste the Transaction ID and submit for admin verification.',
    ],
    active: true,
    sortOrder: 1,
  },
  {
    id: 'tut_2',
    title: 'How to Add Your Wallet',
    subtitle: 'Link your bKash, Nagad, or Upay account securely.',
    category: 'nagad',
    duration: '01:45',
    videoUrl: '',
    thumbnailUrl: '',
    slot: 2,
    steps: [
      'Go to the Wallet tab from the bottom navigation bar.',
      'Select your provider and enter your mobile wallet number.',
      'Set a secure PIN to protect your linked wallet settings.',
    ],
    active: true,
    sortOrder: 2,
  },
  {
    id: 'tut_3',
    title: 'How to Invite & Earn',
    subtitle: 'Share your referral code to build your team.',
    category: 'team',
    duration: '01:20',
    videoUrl: '',
    thumbnailUrl: '',
    slot: 3,
    steps: [
      'Open the Team page and copy your unique referral code.',
      'Share your code with friends during sign up.',
      'Track your team members and referral bonuses live.',
    ],
    active: true,
    sortOrder: 3,
  },
];

export const DEFAULT_TASKS: EarnTask[] = [
  {
    id: 'task_daily_login',
    title: 'Daily Check-In',
    description: 'Sign in daily to earn bonus reward points.',
    points: 25,
    chances: 0,
    category: 'daily',
    active: true,
    sortOrder: 1,
  },
  {
    id: 'task_link_wallet',
    title: 'Link a Wallet Account',
    description: 'Add your bKash, Nagad, or Upay wallet number.',
    points: 50,
    chances: 1,
    category: 'wallet',
    active: true,
    sortOrder: 2,
  },
  {
    id: 'task_first_order',
    title: 'Submit First Task Order',
    description: 'Complete your first verified purchase order in Task Market.',
    points: 100,
    chances: 1,
    category: 'trading',
    active: true,
    sortOrder: 3,
  },
];

export const DEFAULT_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'ann_welcome',
    title: 'Welcome to First Pay',
    message: 'Complete daily check-ins and verified tasks to grow your BDT balance.',
    kind: 'system',
    active: true,
  },
];

export const DEFAULT_SUPPORT_LINKS: SupportLinkItem[] = [
  {
    id: 'sup_telegram',
    title: 'Telegram Support',
    subtitle: 'Official 24/7 customer service channel',
    url: 'https://t.me/firstpay_support',
    iconKey: 'telegram',
    iconDataUrl: '',
    active: true,
    sortOrder: 1,
  },
  {
    id: 'sup_telegram_group',
    title: 'Telegram Community',
    subtitle: 'Join announcements and member discussions',
    url: 'https://t.me/firstpay_community',
    iconKey: 'telegram_group',
    iconDataUrl: '',
    active: true,
    sortOrder: 2,
  },
  {
    id: 'sup_whatsapp',
    title: 'WhatsApp Helpdesk',
    subtitle: 'Direct support chat for order assistance',
    url: 'https://wa.me/8801700000000',
    iconKey: 'whatsapp',
    iconDataUrl: '',
    active: true,
    sortOrder: 3,
  },
  {
    id: 'sup_facebook',
    title: 'Facebook Page',
    subtitle: 'Latest news and verified updates',
    url: 'https://facebook.com',
    iconKey: 'facebook',
    iconDataUrl: '',
    active: true,
    sortOrder: 4,
  },
  {
    id: 'sup_email',
    title: 'Email Support',
    subtitle: 'support@firstpay.app',
    url: 'mailto:support@firstpay.app',
    iconKey: 'email',
    iconDataUrl: '',
    active: true,
    sortOrder: 5,
  },
];

export interface RewardPrize {
  id: string;
  label: string;
  points: number;
  weight: number;
  color: string;
}

export const REWARD_PRIZES: RewardPrize[] = [
  { id: 'pz_10', label: 'Starter Bonus', points: 10, weight: 35, color: '#10B981' },
  { id: 'pz_25', label: 'Daily Spark', points: 25, weight: 28, color: '#059669' },
  { id: 'pz_50', label: 'Lucky Boost', points: 50, weight: 18, color: '#0EA5E9' },
  { id: 'pz_100', label: 'Silver Drop', points: 100, weight: 11, color: '#6366F1' },
  { id: 'pz_250', label: 'Gold Rush', points: 250, weight: 6, color: '#F59E0B' },
  { id: 'pz_500', label: 'Grand Jackpot', points: 500, weight: 2, color: '#EF4444' },
];
