import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // 네이버 지도 Client ID는 웹앱들과 같은 이름(NEXT_PUBLIC_NAVER_MAPS_CLIENT_ID)으로 쓴다. 비밀키는 노출하지 않는다.
  envPrefix: ['VITE_', 'NEXT_PUBLIC_NAVER_MAPS_CLIENT_ID'],
  test: { environment: 'jsdom', setupFiles: ['./src/test/setup.ts'] },
})
