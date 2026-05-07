import * as React from 'react';
import { Alert } from '@/services/alert';
import { siteService } from '@/src/features/site/services/site-service';
import { LuGlobe, LuImage, LuInfo, LuLayoutTemplate, LuMapPin, LuPhone, LuPlus, LuSettings2, LuTag, LuX } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';

import type { CodeModel } from '@/types/models';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';

interface NewSiteFormData {
  name: string;
  domainName: string;
  description: string;
  distributionCode: string;
  tags: string;
  contactNumber: string;
  intro: string;
  content: string;
  searchEngineExposed: boolean;
  imageExposed: boolean;
  zipcode: string;
  addressValue: string;
  profileImage: File | null;
  backgroundImage: File | null;
}

export function NewSitePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = React.useState(false);
  const [codeTree, setCodeTree] = React.useState<CodeModel[]>([]);
  const [selectedPath, setSelectedPath] = React.useState<string[]>([]);
  const [previews, setPreviews] = React.useState<{ profile: string | null; background: string | null }>({
    profile: null,
    background: null
  });

  const [formData, setFormData] = React.useState<NewSiteFormData>({
    name: '',
    domainName: '',
    description: '',
    distributionCode: '',
    tags: '',
    contactNumber: '',
    intro: '',
    content: '',
    searchEngineExposed: true,
    imageExposed: true,
    zipcode: '',
    addressValue: '',
    profileImage: null,
    backgroundImage: null
  });

  React.useEffect(() => {
    siteService
      .getDistributionCodes({ name: 'SITE_DISTRIBUTION', isNested: true })
      .then((codes) => {
        setCodeTree(codes);
      })
      .catch((error) => console.error('Failed to load distribution codes:', error));
  }, []);

  React.useEffect(() => {
    return () => {
      if (previews.profile) URL.revokeObjectURL(previews.profile);
      if (previews.background) URL.revokeObjectURL(previews.background);
    };
  }, [previews]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      setFormData((prev) => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, files } = e.target;
    if (files && files.length > 0) {
      const file = files[0];
      const previewUrl = URL.createObjectURL(file);

      setFormData((prev) => ({ ...prev, [name]: file }));
      setPreviews((prev) => {
        const key = name === 'profileImage' ? 'profile' : 'background';
        if (prev[key]) URL.revokeObjectURL(prev[key]!);
        return { ...prev, [key]: previewUrl };
      });
    }
  };

  const removeFile = (name: 'profileImage' | 'backgroundImage') => {
    setFormData((prev) => ({ ...prev, [name]: null }));
    setPreviews((prev) => {
      const key = name === 'profileImage' ? 'profile' : 'background';
      if (prev[key]) URL.revokeObjectURL(prev[key]!);
      return { ...prev, [key]: null };
    });

    const element = document.getElementById(name) as HTMLInputElement;
    if (element) element.value = '';
  };

  const handleCheckboxChange = (name: 'searchEngineExposed' | 'imageExposed', checked: boolean) => {
    setFormData((prev) => ({ ...prev, [name]: checked }));
  };

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!formData.distributionCode) {
      Alert.alert('입력 확인', '분류 코드를 선택해주세요.');
      return;
    }

    setLoading(true);

    try {
      await siteService.createSite({
        name: formData.name,
        domainName: formData.domainName,
        description: formData.description,
        distributionCode: formData.distributionCode,
        tags: formData.tags,
        contactNumber: formData.contactNumber,
        intro: formData.intro,
        content: formData.content,
        searchEngineExposed: formData.searchEngineExposed,
        imageExposed: formData.imageExposed,
        address: {
          zipcode: formData.zipcode,
          value: formData.addressValue
        },
        profileImage: formData.profileImage,
        backgroundImage: formData.backgroundImage
      });

      Alert.alert('성공', '사이트가 성공적으로 생성되었습니다.', [
        { text: '확인', onPress: () => navigate('/sign-in/sites', { replace: true }) }
      ]);
    } catch (error) {
      Alert.handleApiError(error, '사이트 생성 실패');
    } finally {
      setLoading(false);
    }
  };

  const renderHierarchicalSelects = (options: CodeModel[] = codeTree, path: string[] = []): React.ReactNode => {
    if (options.length === 0) return null;

    const level = path.length;
    const selectedId = selectedPath[level] || '';
    const selectedNode = options.find((c) => c.id === selectedId);

    return (
      <React.Fragment key={`level-${level}`}>
        <Select
          value={selectedId}
          onValueChange={(val) => {
            const newPath = [...path, val];
            setSelectedPath(newPath);
            setFormData((prev) => ({ ...prev, distributionCode: val }));
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder={`${level + 1}단계 분류 선택`} />
          </SelectTrigger>
          <SelectContent className="max-h-60 overflow-y-auto">
            {options.map((code) => (
              <SelectItem key={code.id} value={code.id!}>
                {code.description}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {selectedNode &&
          selectedNode.children &&
          selectedNode.children.length > 0 &&
          renderHierarchicalSelects(selectedNode.children, [...path, selectedId])}
      </React.Fragment>
    );
  };

  return (
    <main className="container mx-auto max-w-4xl py-10">
      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <LuPlus className="h-6 w-6" />새 사이트 생성
            </CardTitle>
            <CardDescription>시스템에 새로운 사이트를 추가하기 위한 정보를 입력해주세요.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <section className="space-y-4">
              <h3 className="flex items-center gap-2 font-semibold">
                <LuInfo className="h-4 w-4" /> 기본 정보
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">사이트 이름</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="사이트 이름을 입력하세요"
                    required
                    value={formData.name}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="domainName">도메인 이름</Label>
                  <div className="relative">
                    <LuGlobe className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                    <Input
                      id="domainName"
                      name="domainName"
                      placeholder="example.com"
                      className="pl-10"
                      required
                      value={formData.domainName}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">사이트 설명</Label>
                <Input
                  id="description"
                  name="description"
                  placeholder="사이트에 대한 간단한 설명을 입력하세요"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>
            </section>

            <Separator />

            <section className="space-y-4">
              <h3 className="flex items-center gap-2 font-semibold">
                <LuImage className="h-4 w-4" /> 이미지 설정
              </h3>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="profileImage">프로필 이미지</Label>
                  <div className="flex flex-col gap-3">
                    {previews.profile ? (
                      <div className="bg-muted relative h-40 w-40 overflow-hidden rounded-lg border">
                        <img src={previews.profile} alt="Profile preview" className="h-full w-full object-cover" />
                        <Button
                          type="button"
                          size="icon"
                          className="absolute top-2 right-2 h-6 w-6 rounded-full"
                          onClick={() => removeFile('profileImage')}
                        >
                          <LuX className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="bg-muted/50 text-muted-foreground flex h-40 w-40 flex-col items-center justify-center rounded-lg border-2 border-dashed">
                        <LuImage className="mb-2 h-8 w-8 opacity-20" />
                        <span className="text-xs">미리보기 없음</span>
                      </div>
                    )}
                    <Input
                      id="profileImage"
                      name="profileImage"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="cursor-pointer"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="backgroundImage">배경 이미지</Label>
                  <div className="flex flex-col gap-3">
                    {previews.background ? (
                      <div className="bg-muted relative h-40 w-full overflow-hidden rounded-lg border">
                        <img src={previews.background} alt="Background preview" className="h-full w-full object-cover" />
                        <Button
                          type="button"
                          size="icon"
                          className="absolute top-2 right-2 h-6 w-6 rounded-full"
                          onClick={() => removeFile('backgroundImage')}
                        >
                          <LuX className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="bg-muted/50 text-muted-foreground flex h-40 w-full flex-col items-center justify-center rounded-lg border-2 border-dashed">
                        <LuImage className="mb-2 h-8 w-8 opacity-20" />
                        <span className="text-xs">미리보기 없음</span>
                      </div>
                    )}
                    <Input
                      id="backgroundImage"
                      name="backgroundImage"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </section>

            <Separator />

            <section className="space-y-4">
              <h3 className="flex items-center gap-2 font-semibold">
                <LuTag className="h-4 w-4" /> 분류 설정
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-4">
                  <Label>분류 코드</Label>
                  <div className="space-y-2">{renderHierarchicalSelects()}</div>
                  <input type="hidden" name="distributionCode" value={formData.distributionCode} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tags">태그 (쉼표로 구분)</Label>
                  <Input id="tags" name="tags" placeholder="태그1, 태그2, 태그3" value={formData.tags} onChange={handleChange} />
                </div>
              </div>
            </section>

            <Separator />

            <section className="space-y-4">
              <h3 className="flex items-center gap-2 font-semibold">
                <LuSettings2 className="h-4 w-4" /> 노출 설정
              </h3>
              <div className="flex gap-6 pt-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="searchEngineExposed"
                    checked={formData.searchEngineExposed}
                    onCheckedChange={(checked) => handleCheckboxChange('searchEngineExposed', checked as boolean)}
                  />
                  <Label htmlFor="searchEngineExposed" className="cursor-pointer">
                    검색엔진 노출
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="imageExposed"
                    checked={formData.imageExposed}
                    onCheckedChange={(checked) => handleCheckboxChange('imageExposed', checked as boolean)}
                  />
                  <Label htmlFor="imageExposed" className="cursor-pointer">
                    이미지 노출
                  </Label>
                </div>
              </div>
            </section>

            <Separator />

            <section className="space-y-4">
              <h3 className="flex items-center gap-2 font-semibold">
                <LuMapPin className="h-4 w-4" /> 연락처 및 위치
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="contactNumber">연락처</Label>
                  <div className="relative">
                    <LuPhone className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                    <Input
                      id="contactNumber"
                      name="contactNumber"
                      placeholder="010-1234-5678"
                      className="pl-10"
                      value={formData.contactNumber}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="zipcode">우편번호</Label>
                  <Input id="zipcode" name="zipcode" placeholder="우편번호" value={formData.zipcode} onChange={handleChange} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="addressValue">상세 주소</Label>
                <Input
                  id="addressValue"
                  name="addressValue"
                  placeholder="상세 주소를 입력하세요"
                  value={formData.addressValue}
                  onChange={handleChange}
                />
              </div>
            </section>

            <Separator />

            <section className="space-y-4">
              <h3 className="flex items-center gap-2 font-semibold">
                <LuLayoutTemplate className="h-4 w-4" /> 상세 내용
              </h3>
              <div className="space-y-2">
                <Label htmlFor="intro">소개글</Label>
                <Input id="intro" name="intro" placeholder="짧은 소개글을 입력하세요" value={formData.intro} onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="content">본문 내용</Label>
                <Textarea
                  id="content"
                  name="content"
                  rows={5}
                  className="min-h-30"
                  placeholder="상세 내용을 입력하세요"
                  value={formData.content}
                  onChange={handleChange}
                />
              </div>
            </section>
          </CardContent>
          <CardFooter className="flex justify-between border-t p-6">
            <Button variant="outline" type="button" onClick={() => navigate(-1)} disabled={loading}>
              취소
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? '생성 중...' : '사이트 생성'}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </main>
  );
}
