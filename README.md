# 조립수학학원

수학학원 홈페이지 템플릿입니다. 학년별 교육 과정과 시간표, 수강료, 강사진을 소개하고 레벨 진단 상담을 받으세요.

미리보기: https://orim-math.joripspace.run

## 구성

- 학년별 교육 과정
- 강사진 소개
- 시간표와 수강료
- 수강 후기와 합격 사례
- 상담·레벨 진단 신청

홈페이지 내용과 게시판, 신청 양식은 JoripCMS 관리자(`/admin`)에서 수정합니다.

## 시작하기

```sh
npm ci
npm run verify
```

JoripSpace 템플릿 마켓에서 설치하면 프로젝트에 이 저장소의 코드와 `migrations/`가 함께 들어갑니다. 배포하기 전에 D1 마이그레이션을 적용하세요.

최초 관리자를 만들려면 프로젝트 Secret에 32~128자 영문·숫자·밑줄·하이픈으로 구성한 `ADMIN_SETUP_TOKEN`을 등록하고 `/admin/setup`에서 입력합니다. 첫 계정을 만든 뒤에는 Secret을 삭제해도 됩니다.

## 파일 구조

- `frontend/`: 공개 홈페이지 HTML·CSS·JS와 이미지
- `cms/`: 프로젝트 설정과 CMS 확장
- `src/`: JoripCMS 관리 코드 (템플릿 업데이트로 관리)
- `migrations/`: D1 스키마와 초기 콘텐츠
