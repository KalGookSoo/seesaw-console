import { Navigate, Route, Routes } from 'react-router'
import { PublicLayout } from './components/PublicLayout'
import Home from './pages/Home'
import StyleGuide from './pages/StyleGuide'

export default function App() {
  return <Routes><Route element={<PublicLayout />}>
    <Route path="/" element={<Home />} />
    <Route path="/sign-in" element={<main className="public-placeholder"><h2>Sign in</h2><p>로그인 화면을 준비하고 있습니다.</p></main>} />
    <Route path="/style-guide" element={<StyleGuide />} />
    <Route path="/style-guide/:group" element={<StyleGuide />} />
    <Route path="/style-guide/atoms/display" element={<Navigate to="/style-guide/atoms/status" replace />} />
    <Route path="/style-guide/organisms/account-role-management" element={<Navigate to="/style-guide/organisms/account-sites" replace />} />
    <Route path="/style-guide/:group/:item" element={<StyleGuide />} />
    <Route path="*" element={<main className="public-placeholder"><h2>페이지를 찾을 수 없습니다.</h2></main>} />
  </Route></Routes>
}
