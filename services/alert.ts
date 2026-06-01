import { ApiError } from '@/services/api-client';

export type AlertButton = {
  text: string;
  onPress?: () => void;
  variant?: 'default' | 'outline' | 'destructive' | 'secondary' | 'ghost' | 'link';
  style?: 'default' | 'cancel' | 'destructive'; // 하위 호환성 유지
};

export type AlertState = {
  isOpen: boolean;
  title: string;
  message?: string;
  buttons?: AlertButton[];
};

type AlertObserver = (state: AlertState) => void;
let observer: AlertObserver | null = null;

function getMessage(error: unknown): string {
  return error instanceof Error ? error.message : '일시적인 문제가 발생했습니다.';
}

export const Alert = {
  _subscribe: (cb: AlertObserver) => {
    observer = cb;
  },

  /**
   * 일반 알림창을 띄웁니다.
   */
  alert: (title: string, message?: string, buttons?: AlertButton[]) => {
    if (observer) {
      observer({
        isOpen: true,
        title,
        message,
        buttons: buttons || [{ text: '확인', variant: 'default' }]
      });
    }
  },

  /**
   * 확인/취소가 있는 확인창을 띄웁니다.
   */
  confirm: (title: string, message: string, onConfirm: () => void, confirmText = '확인', cancelText = '취소') => {
    Alert.alert(title, message, [
      { text: cancelText, variant: 'outline', style: 'cancel' },
      { text: confirmText, variant: 'default', onPress: onConfirm }
    ]);
  },

  close: () => {
    if (observer) {
      observer({
        isOpen: false,
        title: '',
        message: '',
        buttons: []
      });
    }
  },

  handleApiError: (error: unknown, defaultTitle = '알림') => {
    console.error(`[API 오류] ${defaultTitle}:`, error);

    let title = defaultTitle;
    let message = '일시적인 문제가 발생했습니다.';

    if (error instanceof ApiError) {
      const serverMsg = error.serverMessage;
      switch (error.status) {
        case 400:
          title = '입력 확인';
          message = serverMsg || '입력하신 정보를 다시 확인해주세요.';
          break;
        case 401:
          title = '신원 확인 필요';
          message = '세션이 만료되었습니다. 다시 로그인해주세요.';
          break;
        case 403:
          title = '권한 없음';
          message = '해당 작업을 수행할 권한이 없습니다.';
          break;
        case 404:
          title = '정보 없음';
          message = '요청하신 정보를 찾을 수 없습니다.';
          break;
        case 409:
          title = '중복 확인';
          message = serverMsg || '이미 등록된 정보입니다.';
          break;
        case 500:
          title = '시스템 오류';
          message = '서버 내부 오류가 발생했습니다. 서비스 관리자에게 문의해주세요.';
          break;
        default:
          title = '시스템 알림';
          message = serverMsg || `응답이 올바르지 않습니다. (코드: ${error.status})`;
      }
    } else {
      message = getMessage(error);
    }

    Alert.alert(title, message);
  }
};
