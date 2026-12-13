import EnglishArticle from "@/components/EnglishArticle";
export const metadata = {"title": "Privacy policy | Mahjong Tsujigiri!", "description": "Last updated: October 27, 2026"};
const sections = [
  {
    "title": "About this policy",
    "paragraphs": [
      "Mahjong Tsujigiri! (the “App”) is a mahjong practice game provided by OrangeZely (the “Developer”). This policy describes how information is handled in the App."
    ]
  },
  {
    "title": "1. Information collected",
    "bullets": [
      "Player name (nickname): the name you choose when submitting a leaderboard entry. You do not need to use your real name.",
      "Game scores and results: correct answers, total answers, accuracy, score, and game mode submitted to the leaderboard.",
      "Play usage: when a game starts or ends, and when you reach the daily play limit, the App sends a random ID generated for your device, the game mode, correct answers, total answers, score, platform (iOS, Android, or web), display language, and whether Premium is active. It does not include your player name or advertising identifiers.",
      "Sign-in information (only if you sign in with Google or Apple): with Google, the user ID issued by Google, your email address, your Google display name, and your profile picture URL; with Sign in with Apple (iOS app only), the user ID issued by Apple and the email address (which may be an Apple private relay address) and name you choose to share. Your play history (including the problems you solved and your answers), best score, completed lessons, and player name are also saved to your account.",
      "Purchase information: purchase history, subscription status, and an app user ID used to manage purchase entitlements.",
      "Device, advertising, usage, and diagnostic information: third-party services may collect device identifiers, advertising data, product interactions, other usage data, approximate location, crash data, and performance data to deliver ads, improve quality, and prevent abuse."
    ],
    "paragraphs": [
      "The App does not ask you to enter your real name, address, telephone number, email address, or precise location. If you sign in with Google or Apple, the App receives your email address and the other details above. In the LINE version, your LINE display name may be used to initialize your player name if you have not already chosen one."
    ]
  },
  {
    "title": "2. How information is used",
    "bullets": [
      "Providing the leaderboard and calculating rankings.",
      "Keeping signed-in users' records across devices and reserving their leaderboard name so others cannot use it.",
      "Making Premium bought in the app available on other devices, including the web version, when you sign in with the same account.",
      "Managing purchases, subscriptions, and restoration.",
      "Delivering and measuring advertising and preventing abuse.",
      "Investigating problems and improving performance and app quality.",
      "Understanding how each mode is used, to improve problems and modes. The Developer reviews aggregated numbers only."
    ]
  },
  {
    "title": "3. Information stored on your device",
    "paragraphs": [
      "Play history and your best score are stored on your device. They are not uploaded as history records unless you sign in with Google, in which case they are also saved to your account so you can use them on other devices. The play usage described in section 1 is sent separately for aggregate statistics and does not include the problems you solved or your answers. You can delete them on the History screen. Your nickname, language choice, daily play count, and review-request status are also stored locally. Browser and native app storage are separate."
    ]
  },
  {
    "title": "4. Advertising and privacy choices",
    "paragraphs": [
      "The native App may use Google AdMob, provided by Google LLC. Google may collect device and advertising identifiers, usage data, approximate location, and diagnostics for advertising, measurement, and abuse prevention.",
      "Where required, Google’s User Messaging Platform presents a privacy message. When privacy options are required, use “Ad privacy choices” in the App to review or change your choices. If the App cannot establish permission to request ads, it does not request them. Advertising choices and any device tracking permission are separate."
    ]
  },
  {
    "title": "5. Third-party services",
    "bullets": [
      "Supabase: storing leaderboard data and play usage, providing practice problems, sign-in (Supabase Auth), and storing records linked to your account.",
      "Google: signing in with your Google account.",
      "Apple: Sign in with Apple (iOS app only).",
      "RevenueCat and Apple App Store / Google Play: managing purchases, subscriptions, and restoration. If you sign in, your account's user ID is linked to your purchase records.",
      "Google AdMob and UMP: advertising, measurement, abuse prevention, and advertising privacy choices.",
      "LINE LIFF, when using the LINE version: obtaining your display name as described above."
    ],
    "paragraphs": [
      "Each service handles information under its own privacy policy."
    ]
  },
  {
    "title": "6. Sharing information",
    "paragraphs": [
      "The Developer does not share collected information except for the service processing described above, with your consent, or as required by law. Names and scores submitted to the leaderboard are visible to other users."
    ]
  },
  {
    "title": "7. Deleting data",
    "paragraphs": [
      "If you signed in with Google or Apple, you can delete your account, the records saved to it, and the leaderboard scores submitted while signed in at any time with \"Delete account\" on the Account screen. To request deletion of a leaderboard entry submitted without signing in, contact the address below. After confirming the registered player name, we will remove the entry promptly. Deleting local history does not remove a leaderboard entry."
    ]
  },
  {
    "title": "8. Changes",
    "paragraphs": [
      "This policy may be updated when necessary. Significant changes will be announced on this page."
    ]
  },
  {
    "title": "9. Contact",
    "paragraphs": [
      "mahjong.tsujigiri@gmail.com"
    ]
  }
];
export default function Page() { return <EnglishArticle title="Privacy policy" intro="Last updated: October 27, 2026" sections={sections} practice="/en/"><p className="mt-6"><a className="underline text-gold-300" href="https://policies.google.com/technologies/ads?hl=en" target="_blank" rel="noopener noreferrer">Google advertising policy</a></p></EnglishArticle>; }
