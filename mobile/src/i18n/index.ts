import { create } from 'zustand';
import { getItem, setItem } from '../store/storage';

type Language = 'en' | 'ur';

const translations: Record<Language, Record<string, string>> = {
  en: {
    'app.name': 'HomeOS',
    'app.tagline': 'Your family, organized.',
    'auth.login': 'Sign In',
    'auth.register': 'Sign Up',
    'auth.logout': 'Sign Out',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.forgotPassword': 'Forgot password?',
    'auth.noAccount': "Don't have an account?",
    'auth.hasAccount': 'Already have an account?',
    'auth.createAccount': 'Create Account',
    'auth.name': 'Name',
    'auth.confirmPassword': 'Confirm Password',
    'auth.resetPassword': 'Reset Password',
    'auth.sendOTP': 'Send OTP',
    'auth.verifyOTP': 'Verify OTP',
    'auth.newPassword': 'New Password',
    'auth.enterEmail': 'Enter your email',
    'dashboard.greeting.morning': 'Good Morning',
    'dashboard.greeting.afternoon': 'Good Afternoon',
    'dashboard.greeting.evening': 'Good Evening',
    'dashboard.quickActions': 'Quick Actions',
    'dashboard.spendingByCategory': 'Spending by Category',
    'notification.title': 'Notifications',
    'notification.markAllRead': 'Mark all read',
    'notification.empty': 'No notifications yet',
    'profile.title': 'Profile',
    'profile.darkMode': 'Dark Mode',
    'profile.options': 'Profile Options',
    'profile.changePhoto': 'Change Photo',
    'profile.updateDetails': 'Update Details',
    'profile.changePassword': 'Change Password',
    'profile.signOut': 'Sign Out',
    'settings.title': 'Settings',
    'settings.appTheme': 'App Theme',
    'settings.system': 'System',
    'settings.light': 'Light',
    'settings.dark': 'Dark',
    'household.title': 'Household',
    'household.invite': 'Invite Member',
    'household.create': 'Create Household',
    'household.noHousehold': 'No household yet',
    'household.noHouseholdDesc': 'Create one to get started',
    'common.save': 'Save Changes',
    'common.cancel': 'Cancel',
    'common.loading': 'Loading...',
    'common.search': 'Search',
  },
  ur: {
    'app.name': 'ہوم او ایس',
    'app.tagline': 'آپ کا خاندان، منظم۔',
    'auth.login': 'سائن ان',
    'auth.register': 'سائن اپ',
    'auth.logout': 'سائن آؤٹ',
    'auth.email': 'ای میل',
    'auth.password': 'پاس ورڈ',
    'auth.forgotPassword': 'پاس ورڈ بھول گئے؟',
    'auth.noAccount': 'اکاؤنٹ نہیں ہے؟',
    'auth.hasAccount': 'پہلے سے اکاؤنٹ ہے؟',
    'auth.createAccount': 'اکاؤنٹ بنائیں',
    'auth.name': 'نام',
    'auth.confirmPassword': 'پاس ورڈ کی تصدیق کریں',
    'auth.resetPassword': 'پاس ورڈ ری سیٹ کریں',
    'auth.sendOTP': 'OTP بھیجیں',
    'auth.verifyOTP': 'OTP کی تصدیق کریں',
    'auth.newPassword': 'نیا پاس ورڈ',
    'auth.enterEmail': 'اپنا ای میل درج کریں',
    'dashboard.greeting.morning': 'صبح بخیر',
    'dashboard.greeting.afternoon': 'دوپہر بخیر',
    'dashboard.greeting.evening': 'شام بخیر',
    'dashboard.quickActions': 'فوری اقدامات',
    'dashboard.spendingByCategory': 'زمرہ کے مطابق اخراجات',
    'notification.title': 'اطلاعات',
    'notification.markAllRead': 'سب پڑھ لیا',
    'notification.empty': 'ابھی کوئی اطلاع نہیں',
    'profile.title': 'پروفائل',
    'profile.darkMode': 'ڈارک موڈ',
    'profile.options': 'پروفائل کے اختیارات',
    'profile.changePhoto': 'تصویر تبدیل کریں',
    'profile.updateDetails': 'تفصیلات اپ ڈیٹ کریں',
    'profile.changePassword': 'پاس ورڈ تبدیل کریں',
    'profile.signOut': 'سائن آؤٹ',
    'settings.title': 'سیٹنگز',
    'settings.appTheme': 'ایپ تھیم',
    'settings.system': 'سسٹم',
    'settings.light': 'لائٹ',
    'settings.dark': 'ڈارک',
    'household.title': 'گھرانہ',
    'household.invite': 'ممبر کو دعوت دیں',
    'household.create': 'گھرانہ بنائیں',
    'household.noHousehold': 'ابھی کوئی گھرانہ نہیں',
    'household.noHouseholdDesc': 'شروع کرنے کے لیے ایک بنائیں',
    'common.save': 'محفوظ کریں',
    'common.cancel': 'منسوخ کریں',
    'common.loading': 'لوڈ ہو رہا ہے...',
    'common.search': 'تلاش کریں',
  },
};

interface I18nState {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const getInitialLanguage = (): Language => {
  const stored = getItem('language');
  if (stored === 'ur' || stored === 'en') return stored;
  return 'en';
};

export const useI18n = create<I18nState>((set, get) => ({
  language: getInitialLanguage(),
  setLanguage: (language) => {
    setItem('language', language);
    set({ language });
  },
  t: (key: string) => {
    const { language } = get();
    return translations[language]?.[key] ?? key;
  },
}));
