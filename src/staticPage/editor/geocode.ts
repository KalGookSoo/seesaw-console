/** 지도 블록 주소 검색. 네이버 지도 JS의 geocoder 서브모듈을 쓰며 VITE_NAVER_MAPS_CLIENT_ID가 있을 때만 켠다. */
export type GeocodeResult = { address: string; lat: string; lng: string }

type NaverGeocoder = {
  Service: {
    Status: { OK: string }
    geocode: (options: { query: string }, callback: (status: string, response: { v2: { addresses: { roadAddress: string; jibunAddress: string; x: string; y: string }[] } }) => void) => void
  }
}

declare global {
  interface Window { naver?: { maps?: NaverGeocoder } }
}

export const naverMapsClientId: string | undefined = import.meta.env.VITE_NAVER_MAPS_CLIENT_ID || undefined

let loading: Promise<NaverGeocoder> | undefined

function loadGeocoder(): Promise<NaverGeocoder> {
  if (window.naver?.maps?.Service) return Promise.resolve(window.naver.maps)
  loading ??= new Promise<NaverGeocoder>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = `https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${encodeURIComponent(naverMapsClientId ?? '')}&submodules=geocoder`
    script.onload = () => window.naver?.maps?.Service ? resolve(window.naver.maps) : reject(new Error('지도 서비스를 불러오지 못했습니다.'))
    script.onerror = () => reject(new Error('지도 서비스를 불러오지 못했습니다.'))
    document.head.append(script)
  }).catch((error: unknown) => { loading = undefined; throw error })
  return loading
}

/** 좌표는 소수점 7자리까지 문자열로 남긴다(서버 정제 규칙: 정수 3자리, 소수 10자리 이하). */
const coordinate = (value: string) => String(Math.round(Number(value) * 1e7) / 1e7)

export async function geocode(query: string): Promise<GeocodeResult[]> {
  const maps = await loadGeocoder()
  return new Promise((resolve, reject) => {
    maps.Service.geocode({ query }, (status, response) => {
      if (status !== maps.Service.Status.OK) { reject(new Error('주소를 검색하지 못했습니다.')); return }
      resolve(response.v2.addresses.map((item) => ({ address: item.roadAddress || item.jibunAddress, lat: coordinate(item.y), lng: coordinate(item.x) })))
    })
  })
}
