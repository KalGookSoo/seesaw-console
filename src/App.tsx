import { Navigate, Route, Routes } from 'react-router'
import { PublicLayout } from './components/PublicLayout'
import { ContactPage } from './pages/ContactPage'
import Home from './pages/Home'
import { SignInPage } from './pages/SignInPage'
import StyleGuide from './pages/StyleGuide'
import { AccountPage } from './pages/AccountPage'
import { WorkspacePage } from './pages/WorkspacePage'
import { SessionProvider } from './auth/session'
import { ScrollToTop } from './components/ScrollToTop'

export default function App() {
  return <SessionProvider><ScrollToTop /><Routes><Route element={<PublicLayout />}>
    <Route path="/" element={<Home />} />
    <Route path="/contact" element={<ContactPage />} />
    <Route path="/sign-in" element={<SignInPage />} />
        <Route path="/account" element={<AccountPage />} />
    <Route path="/style-guide" element={<StyleGuide />} />
    <Route path="/style-guide/:group" element={<StyleGuide />} />
    <Route path="/style-guide/atoms/display" element={<Navigate to="/style-guide/atoms/status" replace />} />
    <Route path="/style-guide/organisms/account-role-management" element={<Navigate to="/style-guide/organisms/account-sites" replace />} />
    <Route path="/style-guide/:group/:item" element={<StyleGuide />} />
    <Route path="*" element={<main className="public-placeholder"><h2>페이지를 찾을 수 없습니다.</h2></main>} />
  </Route>
    <Route path="/workspace/*" element={<WorkspacePage />} />
  </Routes></SessionProvider>
}
