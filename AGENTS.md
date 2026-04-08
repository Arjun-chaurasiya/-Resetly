# Resetly Project Context & Knowledge Base

## 🌟 Project Identity
**Resetly** is a community-driven habit-building and support platform. Its core mission is to help users overcome challenges and grow "one day at a time" through connection, reflection, and mutual support.

## 🏗️ Technical Architecture
- **Frontend**: React 19 (Functional Components, Hooks) with Vite.
- **Styling**: Tailwind CSS 4.0 (Utility-first, responsive design).
- **Backend**: Firebase 12 (Firestore, Auth).
- **Animations**: Framer Motion 12 (`motion/react`).
- **Icons**: Lucide React.
- **Routing**: React Router DOM 7.
- **Notifications**: React Hot Toast.
- **Markdown**: React Markdown (for rendering content).

## 📊 Data Model (Firestore)
Defined in `firebase-blueprint.json`:
- **users**: Profiles (name, bio, profileImage, role, isAnonymousDefault).
- **posts**: Community feed content (userId, content, isAnonymous, authorName, media, tags).
- **comments**: Nested under posts or top-level with postId.
- **reactions**: Post reactions (support, strong, relate).
- **progress**: Tracking sobriety/habit streaks (soberDays, startDate).
- **reports**: Moderation system for posts/comments.
- **connections**: Peer-to-peer relationships (pending/accepted).
- **follows**: One-way user follows.
- **messages**: Real-time direct messaging (connectionId, participants, read status).
- **events**: Community-organized gatherings.
- **pages**: Dedicated community spaces.
- **notifications**: Real-time user alerts (likes, comments, connections).
- **habits**: Daily checklist items for users.
- **typing**: Real-time typing indicators for chat.

## 🔐 Security & Access Control
- **Admin Access**: 
    - Hardcoded primary admin: `arjunkmr1997@gmail.com`.
    - Firestore-based role check (`role === "admin"`).
    - Admin routes: `/admin`, `/admin-login`.
- **User Access**: Most features require authentication. `Landing.tsx` is the entry point for guests.
- **Privacy**: Support for anonymous posting and commenting to encourage vulnerability.
- **Invitations**: "Invite Friends" feature in `MyNetwork.tsx` copies a direct signup link (`/login?mode=signup`) to the clipboard.

## 📱 Key UI/UX Patterns
- **Responsive Navigation**: `Navbar.tsx` handles main navigation.
- **Login/Signup**: `Login.tsx` handles both modes, switching via `mode=signup` query parameter for invitations.
- **Post Sharing**: `PostCard.tsx` includes a share button that uses the Web Share API or copies a link to the clipboard.
- **Post Detail**: `PostDetail.tsx` provides a dedicated view for individual posts, supporting both community and page posts.
- **Search**: `Navbar.tsx` implements a real-time search for people and pages using Firestore prefix matching.
- **Testing**: For every new feature or significant change, related test cases should be documented and verified to ensure stability.
- **Sticky Layouts**: `Home.tsx` uses sticky sidebars for Profile and News/Guidelines.
- **Mobile Messaging**: `Messaging.tsx` toggles between connection list and chat window on small screens.
- **Custom Scrollbars**: `.custom-scrollbar` utility in `src/index.css` (teal/sage theme).
- **Modals**: Centralized `Modal.tsx` and specialized `ExploreReflect.tsx` for post creation.
- **Avatars**: `UserAvatar.tsx` handles consistent user image rendering with fallbacks.
- **Error Handling**: `ErrorBoundary.tsx` wraps the app; `handleFirestoreError` in `src/lib/firebase.ts` provides structured error logging.
- **UI/UX Consistency**:
    - **Navbar**: High-density navigation with real-time badges and active state indicators.
    - **Theming**: Teal/Sage palette with "Plus Jakarta Sans" for a modern, supportive feel.
    - **Feedback**: Extensive use of `react-hot-toast` for all CRUD operations.
    - **Animations**: Subtle Framer Motion transitions for navigation and modal interactions.

## 📂 Core File Structure
- `src/lib/firebase.ts`: Firebase config, Firestore initialization (Enterprise edition), and error handling spec.
- `src/lib/userService.ts`: Centralized logic for fetching/updating user profiles.
- `src/pages/Messaging.tsx`: Complex real-time messaging logic with typing indicators and mobile responsiveness.
- `src/pages/Admin.tsx`: Moderation dashboard with report management and user tables.
- `src/components/ExploreReflect.tsx`: The primary "Reflect & Share" modal with category selection.
- `src/components/HabitList.tsx`: Daily habit tracking component used in sidebars.
- `src/components/ProgressTracker.tsx`: Visual sobriety/streak tracker.

## 🛠️ Developer Guidelines
- **API Keys**: Managed via `firebase-applet-config.json`.
- **Environment**: Server-side rendering handled by `server.ts` (Express + Vite middleware).
- **Testing**: Vitest configured for unit/component testing.
- **Linting**: Strict TypeScript checks (`tsc --noEmit`).
- **Styling**: Always use Tailwind utility classes. Avoid custom CSS files.
- **Icons**: Always use `lucide-react`.
- **Animations**: Always use `motion/react`.
