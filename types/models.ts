/**
 * TypeScript type definitions for Seesaw models
 * Generated from Java model classes in seesaw-api and seesaw-core
 */

// ============================================================================
// Enums
// ============================================================================

/**
 * 게시글 타입
 */
export enum ArticleType {
  MAP = 'MAP',
  HTML = 'HTML',
  CAROUSEL = 'CAROUSEL',
  BUTTON_GROUP = 'BUTTON_GROUP',
  IMAGE = 'IMAGE',
  TABLE = 'TABLE',
  VIDEO = 'VIDEO'
}

/**
 * 카테고리 타입
 */
export enum CategoryType {
  NONE = 'NONE',
  STATIC_CONTENT = 'STATIC_CONTENT',
  BOARD = 'BOARD',
  QNA = 'QNA',
  SCHEDULE = 'SCHEDULE',
  STORE = 'STORE',
  BUSINESS = 'BUSINESS'
}

// ============================================================================
// Value Objects
// ============================================================================

/**
 * 주소
 */
export interface Address {
  /** 우편번호 */
  zipcode?: string | null;
  /** 주소 값 */
  value?: string | null;
}

// ============================================================================
// Base Models
// ============================================================================

/**
 * 기본 모델 인터페이스
 * 모든 모델의 공통 필드를 정의합니다.
 */
export interface BaseModel {
  /** 식별자(UUID) */
  id?: string;
  /** 생성자 계정명 */
  createdBy?: string;
  /** 생성 IP */
  createdIp?: string;
  /** 생성 일시 (ISO 8601 형식) */
  createdDate?: string;
  /** 최종 수정자 계정명 */
  lastModifiedBy?: string;
  /** 최종 수정 IP */
  lastModifiedIp?: string;
  /** 최종 수정 일시 (ISO 8601 형식) */
  lastModifiedDate?: string;
}

/**
 * 계층형 모델 인터페이스
 * 부모-자식 관계를 가지는 모델의 공통 필드를 정의합니다.
 */
export interface AbstractHierarchicalModel<T> extends BaseModel {
  /** 부모 식별자 */
  parentId?: string | null;
  /** 부모 모델 참조 */
  parent?: T | null;
  /** 자식 모델 목록 */
  children?: T[];
}

// ============================================================================
// Domain Models
// ============================================================================

/**
 * JWT 토큰 모델
 */
export interface JsonWebToken {
  /** 액세스 토큰 */
  accessToken?: string;
  /** 리프레시 토큰 */
  refreshToken?: string;
  /** 만료 시간 (초) */
  expiresIn?: number;
}

/**
 * 역할 모델
 */
export interface RoleModel extends BaseModel {
  /** 역할명 (예: ROLE_USER, ROLE_ADMIN) */
  name: string;
  /** 역할 별칭 (예: 일반 사용자, 관리자) */
  alias: string;
}

/**
 * 계정 모델
 */
export interface UserModel extends BaseModel {
  /** 계정명 */
  username: string;
  /** 이름 */
  name: string;
  /** 이메일 */
  email: string;
  /** 연락처 */
  contactNumber?: string | null;
  /** 만료 일시 (ISO 8601 형식) */
  expiredDate?: string | null;
  /** 잠금 일시 (ISO 8601 형식) */
  lockedDate?: string | null;
  /** 패스워드 만료 일시 (ISO 8601 형식) */
  credentialsExpiredDate?: string | null;
  /** 역할 목록 */
  roles?: RoleModel[];
  /** 패스워드 (보안상 일반적으로 노출되지 않음) */
  password?: string;
}

/**
 * 사용자 인증 정보 모델
 */
export interface UserPrincipal {
  /** 사용자 모델 */
  user: UserModel;
  /** 권한 목록 */
  authorities?: string[];
  /** 계정명 */
  username: string;
  /** 계정 만료 여부 */
  accountNonExpired: boolean;
  /** 계정 잠금 여부 */
  accountNonLocked: boolean;
  /** 자격증명 만료 여부 */
  credentialsNonExpired: boolean;
  /** 활성화 여부 */
  enabled: boolean;
}

/**
 * 권한 모델
 */
export interface PermissionModel extends BaseModel {
  /** 대상 식별자 */
  targetId: string;
  /** 역할 식별자 */
  roleId: string;
  /** 비트마스크 */
  mask: number;
}

/**
 * 코드 모델
 */
export interface CodeModel extends AbstractHierarchicalModel<CodeModel> {
  /** 코드 이름 */
  name?: string;
  /** 코드 설명 */
  description?: string;
  /** 정렬 순서 */
  sequence?: number | null;
}

/**
 * 첨부파일 모델
 */
export interface AttachmentModel extends BaseModel {
  /** 참조 식별자 (게시글 또는 댓글 ID) */
  referenceId?: string;
  /** 원본 파일명 */
  originalName?: string;
  /** 저장된 파일명 */
  name?: string;
  /** 파일 경로명 */
  pathName?: string;
  /** MIME 타입 */
  mimeType?: string;
  /** 파일 크기 (바이트) */
  size?: number;
}

/**
 * 사이트 모델
 */
export interface SiteModel extends AbstractHierarchicalModel<SiteModel> {
  /** 사이트 이름 */
  name: string;
  /** 도메인 이름 */
  domainName: string;
  /** 설명 */
  description?: string | null;
  /** 분류 코드 */
  distributionCode?: string | null;
  /** 검색엔진 노출 여부 */
  searchEngineExposed: boolean;
  /** 이미지 노출 여부 */
  imageExposed: boolean;
  /** 태그 */
  tags?: string | null;
  /** 주소 */
  address?: Address | null;
  /** 연락처 */
  contactNumber?: string | null;
  /** 소개글 */
  intro?: string | null;
  /** 본문 */
  content?: string | null;
  /** 카테고리 목록 */
  categories?: CategoryModel[];
  /** 첨부파일 목록 */
  attachments?: AttachmentModel[];
}

/**
 * 카테고리 모델
 */
export interface CategoryModel extends AbstractHierarchicalModel<CategoryModel> {
  /** 카테고리 이름 */
  name?: string;
  /** 카테고리 설명 */
  description?: string | null;
  /** 카테고리 타입 */
  type?: CategoryType;
  /** 사이트 노출 여부 */
  siteExposed?: boolean;
  /** 사이트 노출 순서 */
  siteExposedOrder?: number;
  /** 노출 여부 */
  exposed?: boolean;
  /** 정렬 순서 */
  sequence?: number | null;
  /** 사이트 식별자(UUID) */
  siteId?: string;
  /** 게시글 목록 */
  articles?: ArticleModel[];
  /** 최근 게시글 목록 */
  recentArticles?: ArticleModel[];
}

/**
 * 투표 모델
 */
export interface VoteModel extends BaseModel {
  /** 참조 식별자 (게시글 또는 댓글 ID) */
  referenceId?: string;
  /** 찬성 여부 */
  approved?: boolean;
}

/**
 * 뷰 모델 (조회수)
 */
export interface ViewModel extends BaseModel {
  /** 게시글 식별자(UUID) */
  articleId?: string;
  /** 게시글 참조 */
  article?: ArticleModel;
}

/**
 * 댓글 모델
 */
export interface ReplyModel extends AbstractHierarchicalModel<ReplyModel> {
  /** 노출 여부 */
  exposed?: boolean;
  /** 댓글 본문 */
  content?: string;
  /** 게시글 식별자(UUID) */
  articleId?: string;
  /** 게시글 참조 */
  article?: ArticleModel;
  /** 첨부파일 목록 */
  attachments?: AttachmentModel[];
  /** 투표 목록 */
  votes?: VoteModel[];
}

/**
 * 게시글 모델
 */
export interface ArticleModel extends AbstractHierarchicalModel<SiteModel> {
  /** 노출 여부 */
  exposed?: boolean;
  /** 고정 여부 */
  fixed?: boolean;
  /** 고정 순서 */
  fixedOrder?: number | null;
  /** 제목 */
  title?: string;
  /** 본문 (HTML) */
  content?: string;
  /** 게시글 타입 */
  type?: ArticleType;
  /** 카테고리 식별자 */
  categoryId?: string | null;
  /** 첨부파일 목록 */
  attachments?: AttachmentModel[];
  /** 댓글 목록 */
  replies?: ReplyModel[];
  /** 조회 목록 */
  views?: ViewModel[];
  /** 투표 목록 */
  votes?: VoteModel[];
}

// ============================================================================
// Utility Types
// ============================================================================

/**
 * Utility Types
 */

/**
 * 게시글 보기 타입
 */
export enum ArticleViewType {
  TABLE = 'TABLE',
  CARD = 'CARD'
}

/**
 * 게시글 검색 조건
 */
export interface ArticleSearch {
  /** 카테고리 식별자 */
  categoryId?: string | null;
  /** 카테고리 타입 */
  categoryType?: CategoryType | null;
  /** 보기 타입 */
  viewType?: ArticleViewType;
  /** 검색 필드 */
  keyField?: string | null;
  /** 검색어 */
  keyWord?: string | null;
}

/**
 * 페이지네이션 응답 타입 (Spring Data Page/PagedModel 호환)
 */
export interface PagedModel<T> {
  /** 콘텐츠 목록 */
  content: T[];
  /** 페이지 정보 */
  page?: {
    /** 페이지 크기 */
    size: number;
    /** 전체 요소 개수 */
    totalElements: number;
    /** 전체 페이지 개수 */
    totalPages: number;
    /** 현재 페이지 번호 (0부터 시작) */
    number: number;
  };
}

/**
 * 페이지네이션 응답 타입 (Spring Data Page 호환)
 */
export interface PageResponse<T> {
  /** 콘텐츠 목록 */
  content: T[];
  /** 현재 페이지 번호 (0부터 시작) */
  number: number;
  /** 페이지 크기 */
  size: number;
  /** 전체 요소 개수 */
  totalElements: number;
  /** 전체 페이지 개수 */
  totalPages: number;
  /** 첫 페이지 여부 */
  first: boolean;
  /** 마지막 페이지 여부 */
  last: boolean;
  /** 비어있는 페이지 여부 */
  empty: boolean;
}
