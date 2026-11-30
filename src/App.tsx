import { Route, Routes } from 'react-router'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<main><h1>Seesaw Console</h1><p>백오피스를 준비하고 있습니다.</p></main>} />
      <Route path="*" element={<main><h1>페이지를 찾을 수 없습니다.</h1></main>} />
    </Routes>
  )
}
