# Privacy Policy for CareerPath

**Effective Date:** December 8, 2026  
**App Name:** CareerPath (`com.careerpath.roadmap`)  
**Developer:** CareerPath Development Team  
**Contact:** mohana2004rp@gmail.com  

---

## 1. Overview
CareerPath ("we", "our", or "the App") helps students and developers track their personalized tech career roadmap, rate technical skills, take practice quizzes, and monitor job readiness. We respect your privacy and are committed to protecting your personal information.

## 2. Information We Collect
When you create an account or use CareerPath, we collect only the information necessary to provide the app's features:
- **Account & Profile Data:** Full name, email address, degree/course (e.g., MCA), college/institution name, and optional career bio.
- **Learning & Progress Data:** Self-assessed skill ratings (1–5 scale), enrolled career tracks, completed roadmap topics, quiz attempts and scores, bookmarked study resources, XP, and unlocked achievement badges.
- **Local App Preferences:** Theme palette, animation/haptic preferences, custom API server URL (if configured), and cached dashboard data stored locally on your device for offline viewing.

We do **not** sell your personal data, and we do **not** use third-party advertising networks or behavioral ad trackers.

## 3. How We Use Your Information
Your information is used strictly to:
- Authenticate your account securely and maintain your session.
- Calculate your personalized career readiness score, skill-gap priorities, and learning recommendations via our analytics engine.
- Sync your career progress, roadmap completions, badges, and bookmarks across sessions.
- Deliver optional user-requested local study reminder notifications.

## 4. Data Storage & Security
- **Authentication:** Passwords are never stored in plain text; they are hashed using `bcryptjs`, and API sessions are authenticated via signed JSON Web Tokens (JWT).
- **Database:** Account and progress data are stored in our MongoDB Atlas cloud database.
- **On-Device Storage:** Session tokens, preferences, and offline progress snapshots are stored locally on your device using `AsyncStorage` (Expo mobile) or `localStorage` (web/PWA).

## 5. Mobile Permissions
CareerPath requests only minimal permissions required for core functionality:
- **Internet & Network State:** To sync progress with your configured backend API and detect offline mode.
- **Notifications (Optional):** Used only if you enable the daily local study reminder in Settings or Profile.
- **Vibration / Haptics (Optional):** Used for tactile UI feedback (can be disabled in Settings).

CareerPath does **not** access your camera, microphone, contacts, SMS, or precise GPS location.

## 6. Your Rights & Data Controls
You have full control over your data inside the app:
- **View & Edit:** Update your name, degree, college, and bio at any time from the **Profile** tab.
- **Export:** Download your career readiness data in JSON format from the **Profile** tab.
- **Reset Progress:** Clear all skill ratings, roadmap completions, quiz scores, and badges from **Profile → Reset All Progress to 0%**.
- **Account Deletion:** You can permanently delete your account inside the app (**Profile → Delete Account Permanently**), via our web deletion page at `https://mobile-app-1-mw0u.onrender.com/delete-account`, or by contacting us at **mohana2004rp@gmail.com**.

## 7. Children's Privacy
CareerPath is intended for college students and adult learners (13 years and older). We do not knowingly collect personal information from children under 13.

## 8. Changes to This Policy
We may update this Privacy Policy from time to time. Any updates will be reflected by the Effective Date above and published within the app and at our `/privacy` endpoint.
