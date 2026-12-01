import { Route, Routes } from 'react-router'
import StyleGuide from './pages/StyleGuide'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<main><h1>Seesaw Console</h1><p>백오피스를 준비하고 있습니다.</p></main>} />
      <Route path="/style-guide" element={<StyleGuide />} />
      <Route path="/style-guide/:group" element={<StyleGuide />} />
      <Route path="/style-guide/:group/:item" element={<StyleGuide />} />
      <Route path="*" element={<main><h2>페이지를 찾을 수 없습니다.</h2></main>} />
    </Routes>
  )
}
