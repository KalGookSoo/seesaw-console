import * as React from 'react';
import { Alert } from '@/services/alert';
import { siteService } from '@/src/features/site/services/site-service';
import { LuGlobe, LuInfo, LuLayoutTemplate, LuMapPin, LuPhone, LuPlus, LuTag } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
}

export function NewSitePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = React.useState(false);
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
    addressValue: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      setFormData((prev) => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleCheckboxChange = (name: 'searchEngineExposed' | 'imageExposed', checked: boolean) => {
    setFormData((prev) => ({ ...prev, [name]: checked }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
        }
      });

      window.alert('사이트가 성공적으로 생성되었습니다.');
      navigate('/sign-in/sites');
    } catch (error) {
      Alert.handleApiError(error, '사이트 생성 실패');
    } finally {
      setLoading(false);
    }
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
                  required
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>
            </section>

            <Separator />

            <section className="space-y-4">
              <h3 className="flex items-center gap-2 font-semibold">
                <LuTag className="h-4 w-4" /> 분류 및 노출 설정
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="distributionCode">분류 코드</Label>
                  <Input
                    id="distributionCode"
                    name="distributionCode"
                    placeholder="분류 코드를 입력하세요"
                    required
                    value={formData.distributionCode}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tags">태그 (쉼표로 구분)</Label>
                  <Input id="tags" name="tags" placeholder="태그1, 태그2, 태그3" required value={formData.tags} onChange={handleChange} />
                </div>
              </div>
              <div className="flex gap-6 pt-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="searchEngineExposed"
                    checked={formData.searchEngineExposed}
                    onChange={(e) => handleCheckboxChange('searchEngineExposed', e.target.checked)}
                  />
                  <Label htmlFor="searchEngineExposed" className="cursor-pointer">
                    검색엔진 노출
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="imageExposed"
                    checked={formData.imageExposed}
                    onChange={(e) => handleCheckboxChange('imageExposed', e.target.checked)}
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
                      required
                      value={formData.contactNumber}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="zipcode">우편번호</Label>
                  <Input id="zipcode" name="zipcode" placeholder="우편번호" required value={formData.zipcode} onChange={handleChange} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="addressValue">상세 주소</Label>
                <Input
                  id="addressValue"
                  name="addressValue"
                  placeholder="상세 주소를 입력하세요"
                  required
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
                <Input
                  id="intro"
                  name="intro"
                  placeholder="짧은 소개글을 입력하세요"
                  required
                  value={formData.intro}
                  onChange={handleChange}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="content">본문 내용</Label>
                <Textarea
                  id="content"
                  name="content"
                  rows={5}
                  className="min-h-[120px]"
                  placeholder="상세 내용을 입력하세요"
                  required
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
