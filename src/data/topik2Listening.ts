import type { TopikMcqQuestion } from './topikTypes';

const AUDIO_21_22 =
  '여자: 김 과장님, 다음 달에 출시할 신제품 포장재 말인데요. 단가를 낮추려면 기존 플라스틱 용기를 그대로 쓰는 게 낫지 않을까요?\n' +
  '남자: 당장 생산 비용만 보면 그렇지만, 요즘 소비자들은 제품의 성분 못지않게 친환경 포장 여부도 중요하게 봅니다. 종이 완충재와 생분해 용기로 바꾸면 초기 비용은 조금 늘어도 브랜드 신뢰도를 높이는 데 훨씬 유리할 겁니다.\n' +
  '여자: 일리가 있네요. 그럼 포장재 변경에 따른 추가 비용 견적서를 오늘 오후 회의 전까지 공유해 주실 수 있나요?\n' +
  '남자: 네, 업체 두 곳에서 받은 단가 비교표를 정리해서 두 시까지 보내 드리겠습니다.';

const AUDIO_23_24 =
  '여자: 여보세요, 지난주에 거실 책장을 주문했는데 오늘 오전까지 배송이 안 돼서 연락드렸습니다.\n' +
  '남자: 불편을 드려 죄송합니다, 고객님. 성함과 연락처를 확인해 보니 주문하신 제품은 어제 물류 센터에서 출고되었으나, 폭우로 인해 일부 지역 배송이 하루씩 지연되고 있습니다. 내일 오전 열 시에서 열두 시 사이에 기사님이 방문하여 설치까지 해 드릴 예정입니다.\n' +
  '여자: 내일 오전에는 제가 외출해야 하는데 오후로 시간을 바꿀 수 있을까요?\n' +
  '남자: 네, 가능합니다. 담당 배송 기사님께 오후 세 시 이후 방문으로 일정을 변경해 전달해 드리겠습니다.';

const AUDIO_25_26 =
  '여자: 달빛 전통 시장 야시장이 개장 일 년 만에 지역 대표 명소로 자리 잡았는데요. 성공 비결이 무엇이라고 보십니까?\n' +
  '남자: 단순히 먹거리 부스를 늘리는 대신 상인들과 주민이 함께 운영 기준을 세운 덕분입니다. 기존 야시장들은 일회용품 쓰레기와 심야 소음 때문에 인근 주민들의 민원이 잦았거든요. 그래서 저희는 다회용기 대여소를 설치하고 밤 열 시 이후에는 공연 음향을 제한했습니다. 상권 활성화도 주민들의 일상을 해치지 않는 선에서 이루어져야 오래 지속될 수 있다고 생각합니다.';

const AUDIO_27_28 =
  '여자: 박 대리님, 다음 달부터 우리 부서도 시차 출퇴근제를 시범 운영한다는 공지 보셨어요?\n' +
  '남자: 네, 봤어요. 그런데 거래처와 연락할 일이 많다 보니 출근 시간을 늦추면 업무 협조에 차질이 생기지 않을까 걱정돼서 신청을 망설이고 있어요.\n' +
  '여자: 오전 열 시부터 오후 네 시까지는 전 직원이 함께 근무하는 집중 근무 시간으로 지정되어 있어서 회의나 외부 연락에는 큰 문제가 없을 거예요. 박 대리님은 아침마다 아이 등원 때문에 바쁘시니까 아홉 시 반이나 열 시 출근으로 신청해 보시면 훨씬 여유로울 것 같은데요.\n' +
  '남자: 집중 근무 시간이 따로 정해져 있는 줄은 몰랐네요. 오늘 바로 신청서를 내 봐야겠어요.';

const AUDIO_29_30 =
  '여자: 선생님께서는 삼십 년 넘게 고문서와 옛 서화를 복원할 때 쓰이는 전통 한지만을 고집해 오셨는데요. 기계로 대량 생산한 종이와 어떤 차이가 있습니까?\n' +
  '남자: 전통 방식으로 닥나무 껍질을 삶고 두드려 만든 한지는 섬유질이 서로 치밀하게 얽혀 있어서 수백 년이 지나도 쉽게 바스라지지 않습니다. 게다가 통풍과 습도 조절이 자연스럽게 이루어져 문화재 본래의 색감을 해치지 않지요. 최근에는 해외 박물관에서도 우리 한지의 보존성을 인정해 복원용 원지를 직접 주문하는 사례가 꾸준히 늘고 있습니다.';

const AUDIO_31_32 =
  '여자: 도심 한가운데 방치되어 있던 폐선 부지를 선형 공원으로 조성하자는 계획에 대해 상업 시설을 유치해야 한다는 반론도 만만치 않습니다. 연구원님께서는 어떻게 보십니까?\n' +
  '남자: 단기적인 개발 수익만 따지면 고층 복합 쇼핑몰을 짓는 편이 매력적으로 보일 수 있습니다. 그러나 이미 과밀화된 도심에 대규모 상업 시설이 또 들어서면 교통 혼잡과 열섬 현상만 심화될 뿐입니다. 반면 폐선 길을 따라 녹지 축을 연결하면 단절되었던 동네들이 보행로로 이어지고 주변 골목 상권까지 자연스럽게 살아납니다. 도시 재생은 눈앞의 수익이 아니라 시민의 삶의 질과 장기적인 도시 생태를 기준으로 판단해야 합니다.';

const AUDIO_33_34 =
  '여자: 밤늦게 야식을 먹으면 단순히 섭취 열량이 늘어 살이 찐다고 생각하기 쉽습니다. 하지만 최근 생체 리듬 연구에 따르면 같은 열량의 음식이라도 섭취 시각에 따라 우리 몸의 대사 반응이 크게 달라진다고 합니다. 밤이 되면 소화 효소와 인슐린 분비가 줄어들고 신체는 에너지를 소비하기보다 저장하는 상태로 전환되기 때문입니다. 게다가 늦은 식사는 수면 중 체온 조절과 호르몬 분비를 방해해 다음 날 식욕을 조절하는 기능까지 떨어뜨립니다. 따라서 건강한 체중 관리와 숙면을 위해서는 잠들기 최소 세 시간 전에는 식사를 마치는 습관이 필요합니다.';

const AUDIO_35_36 =
  '남자: 오늘 제12회 청년 사회적 기업가상 시상식에 참석해 주신 내빈 여러분과 수상자 여러분께 깊이 감사드립니다. 올해 수상작으로 선정된 열두 개 기업은 지역의 돌봄 공백 해소부터 폐자원 순환 기술에 이르기까지 우리 사회가 마주한 난제를 창의적인 사업 모델로 풀어냈다는 점에서 큰 울림을 주었습니다. 이윤 추구와 사회적 가치 실현이 결코 상충하지 않는다는 사실을 여러분 스스로 증명해 낸 것입니다. 우리 재단 역시 여러분의 도전이 일회성 실험에 그치지 않도록 향후 삼 년간 판로 개척과 후속 투자 연계를 아낌없이 지원하겠습니다. 수상을 진심으로 축하합니다.';

const AUDIO_37_38 =
  '남자: 최근 공공장소에서의 무질서 행위를 줄이기 위해 과태료를 대폭 인상해야 한다는 목소리가 커지고 있습니다. 강력한 처벌 규정이 있어야 경각심을 줄 수 있지 않을까요?\n' +
  '여자: 처벌 수위를 높이면 일시적인 억제 효과는 있겠지만, 모든 현장을 상시 단속하는 데에는 막대한 행정 비용이 듭니다. 그보다는 시민들이 스스로 바람직한 행동을 선택하도록 물리적 환경을 세심하게 설계하는 접근이 훨씬 효과적입니다. 실제로 지하철 환승 통로 바닥에 보행 방향 유도선을 색깔별로 표시하거나 재활용 수거함 투입구 모양을 품목에 맞게 바꾸었을 때 위반 건수가 절반 이하로 줄었습니다. 강제와 단속에 앞서 자연스러운 행동 변화를 이끄는 환경 설계가 우선되어야 합니다.';

const AUDIO_39_40 =
  '남자: 앞서 살펴본 것처럼 지방 중소 도시들이 출산율 제고나 기업 유치만으로 정주 인구를 늘리는 데에는 뚜렷한 한계가 드러나고 있습니다. 그렇다면 이제는 어떤 방향의 인구 정책이 필요하다고 보십니까?\n' +
  '여자: 주민등록상 거주지만을 기준으로 삼는 시각에서 벗어나 해당 지역과 지속적인 유대를 맺는 이른바 관계 인구에 주목해야 합니다. 일회성 관광객과 달리 계절마다 머물며 원격 근무를 하거나 지역 프로젝트에 참여하는 사람들이 늘어나면 지역 경제와 공동체에 실질적인 활력이 생깁니다. 이를 위해 빈집을 단기 체류형 공유 업무 공간으로 개조하고 지역 주민과 외부 체류자를 잇는 교류 프로그램을 체계적으로 마련할 필요가 있습니다.';

const AUDIO_41_42 =
  '여자: 여러분, 끝내지 못한 과제가 머릿속을 맴돌아 다른 일에 집중하지 못했던 경험이 있으실 겁니다. 심리학에서는 이처럼 미완성된 과업이 완료된 과업보다 기억에 더 강하게 남아 인지적 긴장을 유발하는 현상을 자이가르니크 효과라고 부릅니다. 흔히 일을 끝내야만 이 긴장이 해소된다고 생각하지만, 실험 결과에 따르면 구체적인 실행 계획을 글로 적어 두는 것만으로도 뇌의 작업 기억 부담이 현저히 줄어드는 것으로 나타났습니다. 뇌가 해당 과업을 잊어도 안전하다고 인식하기 때문이지요. 처리할 일이 쌓여 머리가 복잡할 때일수록 머릿속으로만 되뇌기보다 언제 어디서 어떻게 처리할지 기록해 두는 인지적 내려놓기가 집중력 회복의 열쇠가 됩니다.';

const AUDIO_43_44 =
  '남자: 태양 빛이 전혀 닿지 않는 수심 이천 미터 아래의 심해 바닥은 오랫동안 생명체가 살기 어려운 불모지로 여겨졌습니다. 광합성을 통한 유기물 생산이 불가능하기 때문입니다. 그러나 일천구백칠십년대 후반 해저 지각의 갈라진 틈에서 뜨거운 광물질을 뿜어내는 열수구가 발견되면서 이러한 통념은 완전히 뒤집혔습니다. 열수구 주변에는 높은 수압과 독성 황화수소 속에서도 거대한 관벌레와 심해 홍합이 군락을 이루고 있었습니다. 비밀은 황화수소를 산화시켜 화학 에너지를 얻는 공생 박테리아에 있었습니다. 빛 대신 지구 내부의 화학 물질을 에너지원으로 삼는 이 화학 합성 생태계는 생명의 기원과 극한 환경 적응 방식을 밝히는 결정적 단서를 제공하고 있습니다.';

const AUDIO_45_46 =
  '여자: 조선 중기 이후 전국 각지에 확산된 향약과 사창 제도는 흔히 향촌 사회의 상부상조 전통을 보여 주는 모범 사례로만 이해되곤 합니다. 물론 흉년에 곡식을 빌려주고 관혼상제를 함께 치르며 공동체의 결속을 다지는 순기능이 있었던 것은 사실입니다. 그러나 사료에 기록된 실제 운영 양상을 면밀히 들여다보면, 향약의 규약이 재지 사족의 기득권을 유지하고 하층민을 통제하는 수단으로 변질된 측면도 적지 않았습니다. 교화와 부조라는 명분 아래 자의적인 처벌이 이루어지거나 고리대 성격의 곡식 대여로 농민 부담이 가중되기도 했지요. 따라서 전통 시대의 향촌 자치 기구를 평가할 때에는 이상적인 규범에만 머물지 않고 계층 간 이해관계와 권력 작동 방식까지 입체적으로 고찰해야 합니다.';

const AUDIO_47_48 =
  '남자: 최근 복지 수급자 선정부터 채용 심사, 범죄 위험도 예측에 이르기까지 공공 행정 전반에 인공지능 의사 결정 시스템이 빠르게 도입되고 있습니다. 방대한 데이터를 신속하게 처리해 행정 효율을 높이고 담당자의 주관적 편견을 줄일 수 있다는 기대 때문일 것입니다. 하지만 학습 데이터 자체에 과거의 사회적 편향이 내재해 있다면 알고리즘은 오히려 차별을 객관적 지표라는 이름으로 정당화할 위험이 있습니다. 더구나 판단 근거가 불투명한 상태에서는 시민이 부당한 처분에 이의를 제기할 권리마저 실질적으로 제약됩니다. 공공 영역의 알고리즘 도입은 효율성 논리에만 기대어 서두를 것이 아니라, 설계 단계부터 판단 기준의 투명한 공개와 독립적인 검증 절차, 그리고 최종 판단에 대한 인간의 책임 원칙을 제도적으로 확립한 뒤에 추진되어야 마땅합니다.';

const AUDIO_49_50 =
  '여자: 서구의 기념비적 건축이 정교한 비례와 압도적인 외관을 통해 자연 위에 인간의 질서를 세우려 했다면, 한국 전통 건축의 미학은 비움과 관계 맺기에서 출발합니다. 예컨대 전통 정자와 사찰의 누각은 건물 자체를 과시하기보다 기둥과 처마가 만들어 내는 빈 틀을 통해 바깥의 능선과 계절의 변화를 내부 공간으로 끌어들이는 차경의 원리를 구현합니다. 마당 역시 무엇으로 채워진 정원이 아니라 빛과 바람, 사람의 움직임이 머물고 스쳐 가는 여백으로 남겨 두었지요. 오늘날 초고밀도 도시 건축이 단절된 실내 환경과 시각적 과잉으로 피로감을 낳고 있는 만큼, 자연 및 주변 맥락과 호흡하며 여백의 가치를 살린 전통 공간 철학은 현대 건축이 되새겨야 할 중요한 성찰의 자원이 됩니다.';

export const TOPIK2_LISTENING_QUESTIONS: TopikMcqQuestion[] = [
  {
    id: 't2-l-1',
    number: 1,
    kind: 'mcq',
    section: 'listening',
    audioText:
      '여자: 손님, 무엇을 도와드릴까요?\n' +
      '남자: 어제 여기서 산 셔츠인데 소매 부분에 얼룩이 있어서요. 영수증 여기 있는데 새 제품으로 바꿀 수 있을까요?',
    prompt: '대화를 듣고 알맞은 상황을 고르십시오.',
    options: [
      '남자가 세탁소에서 셔츠 세탁을 맡기고 있다.',
      '남자가 매장에서 구입한 옷의 교환을 요청하고 있다.',
      '여자가 남자에게 어울리는 셔츠 색상을 추천하고 있다.',
      '여자가 계산대에서 할인 쿠폰 사용법을 안내하고 있다.',
    ],
    correctIndex: 1,
    points: 2,
    explanation: 'Người nam mang áo sơ mi mua hôm qua bị vết bẩn ở tay áo kèm hóa đơn đến cửa hàng để xin đổi sang sản phẩm mới.',
  },
  {
    id: 't2-l-2',
    number: 2,
    kind: 'mcq',
    section: 'listening',
    audioText:
      '남자: 저기요, 시청 민원실에 가려면 어느 출구로 나가야 하나요?\n' +
      '여자: 삼 번 출구로 나가셔서 오른쪽으로 백 미터쯤 걸어가시면 정면에 보이는 흰색 건물입니다.',
    prompt: '대화를 듣고 알맞은 상황을 고르십시오.',
    options: [
      '시청 창구에서 증명서 발급 신청서를 작성하고 있다.',
      '버스 정류장에서 시청행 버스 도착 시각을 확인하고 있다.',
      '건물 입구에서 방문자 출입증을 교부받고 있다.',
      '지하철역에서 목적지로 가는 길을 물어보고 있다.',
    ],
    correctIndex: 3,
    points: 2,
    explanation: 'Người nam hỏi lối ra số mấy để đến phòng tiếp dân tòa thị chính và người nữ chỉ đường ra cửa số 3.',
  },
  {
    id: 't2-l-3',
    number: 3,
    kind: 'mcq',
    section: 'listening',
    audioText:
      '여자: 이 대리님, 아까 부탁하신 하반기 예산안 출력물하고 참고 자료 정리해서 가져왔습니다.\n' +
      '남자: 아, 고마워요. 바로 검토해야 하니까 책상 위에 놓아 주세요.',
    prompt: '대화를 듣고 알맞은 상황을 고르십시오.',
    options: [
      '여자가 남자에게 요청받은 업무 서류를 전달하고 있다.',
      '남자가 회의실에서 예산안 발표 자료를 화면에 띄우고 있다.',
      '여자가 복사기 고장 수리를 기술팀에 접수하고 있다.',
      '남자가 신입 사원에게 문서 보관함 위치를 설명하고 있다.',
    ],
    correctIndex: 0,
    points: 2,
    explanation: 'Người nữ mang bản in dự thảo ngân sách và tài liệu tham khảo đã sắp xếp xong đến giao cho người nam tại bàn làm việc.',
  },
  {
    id: 't2-l-4',
    number: 4,
    kind: 'mcq',
    section: 'listening',
    audioText:
      '남자: 수진 씨, 내일 전공 세미나 발표 자료는 다 만들었어요?\n' +
      '여자: 거의 다 끝났는데 마지막 통계 표가 한눈에 안 들어와서 어떻게 고칠지 고민이에요.',
    prompt: '다음을 듣고 이어질 수 있는 말을 고르십시오.',
    options: [
      '발표 날짜가 다음 주로 연기돼서 다행이에요.',
      '통계 과목은 지난 학기에 이미 수강 신청을 했어요.',
      '수치를 막대그래프로 바꾸면 훨씬 보기 편할 거예요.',
      '도서관 열람실은 밤 열 시까지 이용할 수 있어요.',
    ],
    correctIndex: 2,
    points: 2,
    explanation: 'Người nữ đang băn khoăn vì bảng thống kê cuối khó nhìn nên lời khuyên chuyển số liệu sang biểu đồ cột là phản hồi tự nhiên nhất.',
  },
  {
    id: 't2-l-5',
    number: 5,
    kind: 'mcq',
    section: 'listening',
    audioText:
      '여자: 박 과장님, 오후에 있을 협력 업체 미팅 장소가 삼 층 소회의실 맞지요?\n' +
      '남자: 참석 인원이 갑자기 늘어나서 조금 전에 오 층 대회의실로 변경됐어요.',
    prompt: '다음을 듣고 이어질 수 있는 말을 고르십시오.',
    options: [
      '그럼 참석자분들께 변경된 장소를 바로 문자로 안내할게요.',
      '소회의실 예약이 취소되지 않아서 정말 다행이네요.',
      '협력 업체 담당자분은 어제 이미 계약을 마쳤어요.',
      '오 층 구내식당은 점심시간에만 운영한다고 들었어요.',
    ],
    correctIndex: 0,
    points: 2,
    explanation: 'Khi biết phòng họp vừa đổi lên phòng họp lớn tầng 5, người nữ nói sẽ nhắn tin thông báo ngay địa điểm mới cho người tham dự là hợp lý nhất.',
  },
  {
    id: 't2-l-6',
    number: 6,
    kind: 'mcq',
    section: 'listening',
    audioText:
      '남자: 주말에 한강 공원에서 열리는 북 페스티벌에 같이 가 볼래요?\n' +
      '여자: 좋긴 한데 토요일 오후부터 비가 많이 온다고 해서 야외 행사가 제대로 열릴지 모르겠어요.',
    prompt: '다음을 듣고 이어질 수 있는 말을 고르십시오.',
    options: [
      '작년 축제에서 산 책이 아직 책장에 꽂혀 있어요.',
      '비가 그치면 자전거를 빌려서 공원을 한 바퀴 돌아요.',
      '입장권은 현장 매표소에서 무료로 나눠 준대요.',
      '그럼 행사 홈페이지에서 우천 시 일정 공지를 먼저 확인해 볼게요.',
    ],
    correctIndex: 3,
    points: 2,
    explanation: 'Trước lo ngại trời mưa làm ảnh hưởng sự kiện ngoài trời, việc kiểm tra thông báo lịch trình khi trời mưa trên trang chủ là câu nối tiếp phù hợp nhất.',
  },
  {
    id: 't2-l-7',
    number: 7,
    kind: 'mcq',
    section: 'listening',
    audioText:
      '여자: 어제 새로 바꾼 사무실 복합기 말인데요, 양면 인쇄 설정을 어디서 하는지 아무리 찾아도 안 보이네요.\n' +
      '남자: 기존 기기랑 메뉴 구성이 달라서 저도 아까 한참 헤맸어요.',
    prompt: '다음을 듣고 이어질 수 있는 말을 고르십시오.',
    options: [
      '컬러 토너는 지난달에 미리 두 개나 주문해 두었어요.',
      '총무팀에서 보내 준 사용 설명서 파일을 메신저로 전달해 드릴까요?',
      '복합기를 창가 쪽으로 옮기니까 통로가 훨씬 넓어졌네요.',
      '인쇄할 분량이 적으면 굳이 제본까지 할 필요는 없어요.',
    ],
    correctIndex: 1,
    points: 2,
    explanation: 'Người nữ không tìm thấy mục in hai mặt trên máy photocopy mới nên lời đề nghị gửi file hướng dẫn sử dụng từ phòng hành chính là phù hợp nhất.',
  },
  {
    id: 't2-l-8',
    number: 8,
    kind: 'mcq',
    section: 'listening',
    audioText:
      '남자: 이번 달 전기 요금이 지난달보다 두 배 가까이 많이 나왔는데 이유를 모르겠어요.\n' +
      '여자: 혹시 베란다에 둔 김치냉장고나 오래된 가전제품 설정 온도가 너무 낮게 되어 있는 건 아니에요?',
    prompt: '다음을 듣고 이어질 수 있는 말을 고르십시오.',
    options: [
      '자동 이체를 신청해 두어서 납부 기한을 놓치지 않았어요.',
      '이사 오기 전 집보다 거실 창문이 커서 채광이 잘돼요.',
      '그러고 보니 여름에 강하게 맞춰 둔 걸 안 바꿨는데 확인해 봐야겠네요.',
      '관리사무소에서 내일 오전 중에 수도 계량기를 점검한대요.',
    ],
    correctIndex: 2,
    points: 2,
    explanation: 'Sau gợi ý của người nữ về nhiệt độ thiết bị điện, người nam sực nhớ chưa chỉnh lại mức làm lạnh mạnh từ mùa hè và nói sẽ kiểm tra ngay.',
  },
  {
    id: 't2-l-9',
    number: 9,
    kind: 'mcq',
    section: 'listening',
    audioText:
      '여자: 팀장님, 모레 있을 고객 초청 간담회 안내장은 모두 발송했고 현수막 시안도 인쇄소에 넘겼습니다.\n' +
      '남자: 수고했어요. 참석 확정 인원이 스물다섯 명으로 늘었던데 다과 수량도 거기에 맞춰 조정했나요?\n' +
      '여자: 아, 다과는 처음 예상 인원인 스무 명 기준으로 주문해 두었어요. 지금 바로 업체에 전화해서 다섯 명분을 추가할게요.\n' +
      '남자: 네, 그렇게 해 주고 좌석 배치도는 제가 오후에 다시 정리할게요.',
    prompt: '다음을 듣고 여자가 이어서 할 행동으로 알맞은 것을 고르십시오.',
    options: [
      '다과 업체에 연락해 주문 수량을 늘린다.',
      '참석자들에게 간담회 안내장을 발송한다.',
      '인쇄소에 현수막 시안 수정을 요청한다.',
      '간담회장의 좌석 배치도를 다시 작성한다.',
    ],
    correctIndex: 0,
    points: 2,
    explanation: 'Thiệp mời và băng rôn đã xong, sơ đồ chỗ ngồi người nam sẽ làm, còn người nữ nói sẽ gọi ngay cho bên cung cấp đồ ăn nhẹ để đặt thêm 5 suất.',
  },
  {
    id: 't2-l-10',
    number: 10,
    kind: 'mcq',
    section: 'listening',
    audioText:
      '남자: 민지 씨, 졸업 전시회 도록에 들어갈 작품 사진이랑 작가 소개 글은 다 모였지요?\n' +
      '여자: 네, 사진 파일은 편집 디자이너에게 보냈는데, 아직 참가자 두 명의 영문 이름 표기를 확인하지 못했어요.\n' +
      '남자: 오늘 저녁까지 인쇄용 최종본을 넘겨야 하니까 서둘러야겠네요. 전시장 조명 점검은 제가 다녀올게요.\n' +
      '여자: 고마워요. 그럼 저는 그 두 사람에게 연락해서 영문 표기부터 바로 확인할게요.',
    prompt: '다음을 듣고 여자가 이어서 할 행동으로 알맞은 것을 고르십시오.',
    options: [
      '전시장에 가서 조명 상태를 점검한다.',
      '편집 디자이너에게 작품 사진 파일을 보낸다.',
      '인쇄소에 들러 도록 샘플을 찾아온다.',
      '참가자에게 연락해 영문 이름 표기를 확인한다.',
    ],
    correctIndex: 3,
    points: 2,
    explanation: 'Người nữ đã gửi file ảnh trước đó và nói rằng ngay bây giờ sẽ liên lạc với hai người tham gia để xác nhận cách viết tên tiếng Anh.',
  },
  {
    id: 't2-l-11',
    number: 11,
    kind: 'mcq',
    section: 'listening',
    audioText:
      '여자: 여보세요, 시민 체육관이지요? 다음 주부터 시작하는 아침 수영 강습 반을 변경하고 싶어서요.\n' +
      '남자: 네, 회원님. 현재 초급반으로 등록되어 계신데 중급반은 정원이 마감되어 대기 신청만 가능합니다.\n' +
      '여자: 그렇군요. 대기 순번이 빠르면 기다려 보고 싶은데 홈페이지에서도 신청할 수 있나요?\n' +
      '남자: 네, 홈페이지 로그인 후 마이페이지에서 반 변경 대기 신청을 누르시면 됩니다. 취소 환불은 개강 전날까지 가능하고요.\n' +
      '여자: 알겠습니다. 지금 바로 접속해서 대기 신청을 해 두어야겠네요.',
    prompt: '다음을 듣고 여자가 이어서 할 행동으로 알맞은 것을 고르십시오.',
    options: [
      '체육관에 방문해 수강료를 환불받는다.',
      '홈페이지에서 중급반 대기 신청을 한다.',
      '초급반 강사에게 수업 일정을 문의한다.',
      '수영 강습에 필요한 준비물을 구입한다.',
    ],
    correctIndex: 1,
    points: 2,
    explanation: 'Kết thúc cuộc gọi, người nữ nói sẽ truy cập trang chủ ngay bây giờ để đăng ký danh sách chờ chuyển sang lớp bơi trung cấp.',
  },
  {
    id: 't2-l-12',
    number: 12,
    kind: 'mcq',
    section: 'listening',
    audioText:
      '남자: 선배님, 실험실 냉동 보관함 온도 경고등이 깜빡이는데 시료를 다른 냉동고로 옮겨야 할까요?\n' +
      '여자: 잠깐만요, 온도가 영하 십오 도까지 올라갔네요. 예비 냉동고 여유 공간은 아까 확보해 두었으니까 시료 상자 옮기는 것 좀 도와줄래요?\n' +
      '남자: 제가 지금 바로 시료 상자부터 옮기고 있을게요. 장비 수리 접수도 해야 하지 않을까요?\n' +
      '여자: 맞아요. 시료는 후배님이 먼저 옮겨 주세요. 저는 시설 관리팀에 전화해서 긴급 점검을 요청할게요.',
    prompt: '다음을 듣고 여자가 이어서 할 행동으로 알맞은 것을 고르십시오.',
    options: [
      '예비 냉동고의 내부 공간을 비운다.',
      '시료 상자를 예비 냉동고로 직접 옮긴다.',
      '시설 관리팀에 냉동 보관함 점검을 요청한다.',
      '실험 결과를 정리하여 보고서를 제출한다.',
    ],
    correctIndex: 2,
    points: 2,
    explanation: 'Người nam đảm nhận chuyển hộp mẫu sang tủ đông dự phòng, còn người nữ sẽ gọi ngay cho đội quản lý cơ sở vật chất để yêu cầu kiểm tra khẩn cấp.',
  },
  {
    id: 't2-l-13',
    number: 13,
    kind: 'mcq',
    section: 'listening',
    audioText:
      '남자: 이번 학기부터 중앙도서관 삼 층 자료실이 협업 학습 공간으로 바뀌었다면서요?\n' +
      '여자: 네, 어제 가 봤는데 칸막이 책상 대신 여럿이 토론할 수 있는 원형 테이블과 전자 칠판이 설치됐더라고요.\n' +
      '남자: 조별 과제 할 때 정말 유용하겠네요. 그냥 가서 빈자리에 앉으면 되나요?\n' +
      '여자: 일반 좌석은 자유롭게 쓰면 되는데, 전자 칠판이 있는 소규모 회의실은 도서관 앱에서 하루 전까지 예약해야 이용할 수 있어요. 주말에도 똑같이 밤 아홉 시까지 문을 열고요.',
    prompt: '다음을 듣고 내용과 일치하는 것을 고르십시오.',
    options: [
      '협업 학습 공간은 중앙도서관 사 층에 마련되었다.',
      '원형 테이블 좌석은 모두 사전 예약을 해야 이용할 수 있다.',
      '주말에는 협업 학습 공간을 운영하지 않는다.',
      '전자 칠판이 설치된 회의실은 하루 전까지 앱으로 예약해야 한다.',
    ],
    correctIndex: 3,
    points: 2,
    explanation: 'Người nữ cho biết bàn thường được ngồi tự do nhưng phòng họp nhỏ có bảng điện tử phải đặt trước ít nhất 1 ngày qua ứng dụng thư viện.',
  },
  {
    id: 't2-l-14',
    number: 14,
    kind: 'mcq',
    section: 'listening',
    audioText:
      '여자: 관람객 여러분께 안내 말씀 드립니다. 국립해양박물관 특별전 <바닷길과 고대 항해>의 오늘 마지막 해설 프로그램이 십오 분 뒤인 오후 네 시에 이 층 기획전시실 입구에서 시작됩니다. 이번 해설은 별도의 사전 신청 없이 현장에서 선착순 스무 분까지 참여하실 수 있으며, 청각 장애인을 위한 수어 통역이 함께 제공됩니다. 전시실 내부에서는 플래시를 사용한 사진 촬영과 음식물 반입이 제한되오니 관람객 여러분의 협조를 부탁드립니다.',
    prompt: '다음을 듣고 내용과 일치하는 것을 고르십시오.',
    options: [
      '해설 프로그램에는 수어 통역 서비스가 함께 제공된다.',
      '해설 프로그램은 온라인 사전 예약자만 참여할 수 있다.',
      '오늘 마지막 해설은 일 층 로비에서 오후 네 시에 시작된다.',
      '기획전시실 안에서는 어떠한 사진 촬영도 허용되지 않는다.',
    ],
    correctIndex: 0,
    points: 2,
    explanation: 'Thông báo nêu rõ chương trình thuyết minh lúc 4 giờ chiều có cung cấp kèm phiên dịch ngôn ngữ ký hiệu cho người khiếm thính.',
  },
  {
    id: 't2-l-15',
    number: 15,
    kind: 'mcq',
    section: 'listening',
    audioText:
      '남자: 인주시가 다음 달 일 일부터 심야 시간대 시민들의 귀가를 돕기 위해 수요 응답형 심야버스를 시범 운행합니다. 기존 노선버스와 달리 승객이 스마트폰 앱으로 출발지와 목적지 인근 정류장을 입력하면 실시간으로 최적 경로를 생성해 운행하는 방식입니다. 운행 시간은 밤 열한 시부터 새벽 두 시까지이며, 요금은 일반 시내버스와 동일하고 지하철 환승 할인도 그대로 적용됩니다. 시는 석 달간 시범 운행 결과를 분석한 뒤 노선 구역을 외곽 주거 지역까지 확대할 방침입니다.',
    prompt: '다음을 듣고 내용과 일치하는 것을 고르십시오.',
    options: [
      '심야버스는 정해진 고정 노선만을 따라 운행한다.',
      '심야버스 이용 시에도 지하철 환승 할인을 받을 수 있다.',
      '심야버스 요금은 일반 시내버스보다 비싸게 책정되었다.',
      '인주시는 이미 시 외곽 전 지역에서 심야버스를 운행하고 있다.',
    ],
    correctIndex: 1,
    points: 2,
    explanation: 'Bản tin cho biết giá vé xe buýt đêm theo yêu cầu bằng với xe buýt nội đô thông thường và vẫn được áp dụng giảm giá chuyển tuyến tàu điện ngầm.',
  },
  {
    id: 't2-l-16',
    number: 16,
    kind: 'mcq',
    section: 'listening',
    audioText:
      '여자: 센터장님, 올해 주민 생활 공구 대여소가 새롭게 개편되었다고 들었습니다. 어떤 점이 달라졌나요?\n' +
      '남자: 그동안은 평일 낮 시간에만 구청 별관을 직접 방문해야 대여가 가능해서 직장인 주민들이 이용하기 어려웠습니다. 그래서 올해부터는 동 주민센터 다섯 곳에 무인 보관함을 설치해 온라인으로 신청한 뒤 퇴근길에도 찾아갈 수 있도록 했습니다. 전동 드릴 같은 기본 공구 외에도 라돈 측정기와 열화상 카메라를 새로 구비했고, 일 인당 최대 사흘까지 무료로 빌릴 수 있습니다.',
    prompt: '다음을 듣고 내용과 일치하는 것을 고르십시오.',
    options: [
      '공구를 빌리려면 평일 낮에 구청 별관을 방문해야 한다.',
      '올해부터 공구 대여 요금이 유료로 전환되었다.',
      '무인 보관함을 통해 퇴근 시간에도 공구를 수령할 수 있다.',
      '열화상 카메라는 대여 품목에서 올해 제외되었다.',
    ],
    correctIndex: 2,
    points: 2,
    explanation: 'Từ năm nay trung tâm lắp tủ tự động tại 5 trung tâm hành chính phường nên người dân đăng ký trực tuyến xong có thể nhận dụng cụ trên đường tan làm.',
  },
  {
    id: 't2-l-17',
    number: 17,
    kind: 'mcq',
    section: 'listening',
    audioText:
      '여자: 주말인데도 아무 약속 없이 집에만 있으면 시간을 허비하는 것 같아서 괜히 불안해져요.\n' +
      '남자: 많은 사람들이 휴일에도 자기 계발이나 특별한 활동을 해야 알차게 보냈다고 생각하더라고요. 하지만 평일 내내 긴장 속에서 일한 뇌와 몸이 회복하려면 아무 계획 없이 머리를 비우는 시간도 꼭 필요합니다. 쉼을 생산성의 잣대로만 재려 하지 말고 온전히 아무것도 하지 않는 여유를 받아들여야 다시 일할 에너지도 생기는 법이에요.',
    prompt: '다음을 듣고 남자의 중심 생각을 고르십시오.',
    options: [
      '재충전을 위해서는 계획 없이 온전히 쉬는 시간도 필요하다.',
      '주말 일정을 미리 세워 두어야 시간 낭비를 줄일 수 있다.',
      '직장인일수록 휴일을 활용해 꾸준히 자기 계발을 해야 한다.',
      '야외 활동보다 실내 취미 생활이 피로 해소에 더 효과적이다.',
    ],
    correctIndex: 0,
    points: 2,
    explanation: 'Ý chính của người nam là không nên đo sự nghỉ ngơi bằng thước đo năng suất mà cần có thời gian nghỉ ngơi trọn vẹn không kế hoạch để tái tạo năng lượng.',
  },
  {
    id: 't2-l-18',
    number: 18,
    kind: 'mcq',
    section: 'listening',
    audioText:
      '여자: 올해는 한 달에 다섯 권씩 읽기로 목표를 세웠는데 권수를 채우다 보니 내용이 잘 기억에 안 남네요.\n' +
      '남자: 독서 목표를 권수로만 정하면 페이지를 빨리 넘기는 데 급급해지기 쉽지요. 사실 책을 많이 읽는 것보다 한 권을 읽더라도 저자의 주장에 질문을 던지고 내 생각과 비교해 보는 과정이 훨씬 중요합니다. 인상 깊은 대목을 직접 요약하거나 자기 언어로 짧은 감상을 적어 보면서 깊이 있게 읽어야 비로소 자기 지식이 됩니다.',
    prompt: '다음을 듣고 남자의 중심 생각을 고르십시오.',
    options: [
      '다양한 분야의 베스트셀러를 골고루 읽는 습관이 중요하다.',
      '매달 구체적인 독서 권수 목표를 세워야 꾸준히 읽을 수 있다.',
      '종이책보다 전자책을 활용하면 독서 속도를 높일 수 있다.',
      '읽은 권수보다 스스로 질문하고 정리하며 깊이 읽는 것이 중요하다.',
    ],
    correctIndex: 3,
    points: 2,
    explanation: 'Người nam nhấn mạnh rằng thay vì chạy theo số lượng sách, việc đặt câu hỏi, đối chiếu suy nghĩ và tóm tắt bằng ngôn ngữ của mình để đọc sâu mới thực sự quan trọng.',
  },
  {
    id: 't2-l-19',
    number: 19,
    kind: 'mcq',
    section: 'listening',
    audioText:
      '여자: 요즘 친환경 소재로 만든 텀블러나 에코백이 예쁘게 나와서 볼 때마다 새로 사고 싶어져요.\n' +
      '남자: 환경을 생각해서 일회용품 대신 다회용품을 찾는 건 좋은 일이지요. 그런데 친환경 제품이라도 생산과 유통 과정에서 탄소와 자원이 소모되는 건 마찬가지입니다. 이미 집에 있는 텀블러와 가방을 두고 새 제품을 자꾸 사 모으면 오히려 환경에 부담을 주게 돼요. 진정한 친환경 소비는 새 친환경 상품을 사는 것이 아니라 지금 가진 물건을 오래 아껴 쓰는 데서 시작됩니다.',
    prompt: '다음을 듣고 남자의 중심 생각을 고르십시오.',
    options: [
      '일회용품 규제를 강화해 다회용품 보급을 앞당겨야 한다.',
      '친환경 제품을 새로 사기보다 기존 물건을 오래 쓰는 것이 중요하다.',
      '소비자의 관심을 끌기 위해 친환경 제품의 디자인을 개선해야 한다.',
      '제품 구매 시 재활용 인증 마크 부착 여부를 반드시 확인해야 한다.',
    ],
    correctIndex: 1,
    points: 2,
    explanation: 'Người nam cho rằng tiêu dùng xanh thực sự không nằm ở việc mua thêm nhiều đồ thân thiện môi trường mới mà ở việc sử dụng bền lâu những món đồ đang có.',
  },
  {
    id: 't2-l-20',
    number: 20,
    kind: 'mcq',
    section: 'listening',
    audioText:
      '여자: 인공지능 번역이랑 문서 요약 도구가 워낙 정확해져서 이제 외국어나 글쓰기를 직접 배울 필요가 줄어든 것 같아요.\n' +
      '남자: 반복적인 초안 작성이나 단순 번역 시간은 확실히 크게 줄여 주지요. 하지만 도구가 내놓은 결과가 맥락에 맞는지 검증하고 미묘한 어조나 논리적 허점을 바로잡는 일은 결국 사용자의 역량에 달려 있습니다. 기본적인 언어 감각과 비판적 사고력이 뒷받침되지 않으면 도구의 오류를 그대로 받아들이게 되므로, 기술이 발달할수록 기초 역량을 기르는 노력이 더 중요합니다.',
    prompt: '다음을 듣고 남자의 중심 생각을 고르십시오.',
    options: [
      '인공지능 도구를 업무에 도입해 문서 작성 시간을 단축해야 한다.',
      '번역 기술의 정확도를 높이려면 전문 분야 데이터를 확충해야 한다.',
      '인공지능 기술이 발전해도 결과를 검증할 기초 역량을 갖춰야 한다.',
      '외국어 교육 과정은 문법보다 회화 중심으로 개편되어야 한다.',
    ],
    correctIndex: 2,
    points: 2,
    explanation: 'Người nam khẳng định dù công cụ AI phát triển đến đâu thì năng lực ngôn ngữ nền tảng và tư duy phản biện của người dùng vẫn rất cần thiết để kiểm chứng kết quả.',
  },
  {
    id: 't2-l-21',
    number: 21,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_21_22,
    prompt: '[21~22] 다음을 듣고 물음에 답하십시오. 남자의 중심 생각으로 알맞은 것을 고르십시오.',
    options: [
      '신제품 출시 일정을 앞당겨 시장 점유율을 확보해야 한다.',
      '초기 비용이 들더라도 친환경 포장재를 도입해 브랜드 신뢰를 높여야 한다.',
      '포장 디자인을 단순화하여 물류 보관 효율을 극대화해야 한다.',
      '생산 단가 절감을 위해 기존 포장재 공급 업체와 재계약해야 한다.',
    ],
    correctIndex: 1,
    points: 2,
    explanation: 'Người nam cho rằng dù chi phí ban đầu tăng đôi chút nhưng chuyển sang bao bì thân thiện môi trường sẽ có lợi hơn nhiều trong việc nâng cao độ tin cậy thương hiệu.',
  },
  {
    id: 't2-l-22',
    number: 22,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_21_22,
    prompt: '[21~22] 들은 내용과 일치하는 것을 고르십시오.',
    options: [
      '남자는 두 업체의 포장재 단가 비교표를 오후 두 시까지 보내기로 했다.',
      '여자는 처음부터 생분해 용기 사용을 적극적으로 주장했다.',
      '신제품은 지난달에 이미 매장에 출시되어 판매되고 있다.',
      '남자는 아직 포장재 업체로부터 견적 자료를 받지 못했다.',
    ],
    correctIndex: 0,
    points: 2,
    explanation: 'Cuối hội thoại, người nam hứa sẽ tổng hợp bảng so sánh đơn giá nhận được từ hai đơn vị cung cấp và gửi trước 2 giờ chiều.',
  },
  {
    id: 't2-l-23',
    number: 23,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_23_24,
    prompt: '[23~24] 다음을 듣고 물음에 답하십시오. 남자가 무엇을 하고 있는지 고르십시오.',
    options: [
      '제품 불량에 따른 환불 절차를 안내하고 있다.',
      '가구 조립 방법과 사후 관리 요령을 설명하고 있다.',
      '배송 지연 사유를 설명하고 방문 일정을 조정하고 있다.',
      '이사 날짜에 맞춰 가구 보관 서비스를 추천하고 있다.',
    ],
    correctIndex: 2,
    points: 2,
    explanation: 'Nhân viên nam giải thích lý do giao kệ sách chậm một ngày do mưa lớn và điều chỉnh lịch lắp đặt sang sau 3 giờ chiều ngày mai theo yêu cầu khách hàng.',
  },
  {
    id: 't2-l-24',
    number: 24,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_23_24,
    prompt: '[23~24] 들은 내용과 일치하는 것을 고르십시오.',
    options: [
      '여자가 주문한 책장은 아직 물류 센터에서 출고되지 않았다.',
      '배송 기사는 추가 요금을 내야만 책장 설치를 해 준다.',
      '여자는 내일 오전 집에서 책장을 직접 받을 예정이다.',
      '기상 악화로 인해 일부 지역의 가구 배송이 하루 늦어졌다.',
    ],
    correctIndex: 3,
    points: 2,
    explanation: 'Người nam cho biết sản phẩm đã xuất kho hôm qua nhưng do mưa lớn nên việc giao hàng ở một số khu vực bị chậm một ngày.',
  },
  {
    id: 't2-l-25',
    number: 25,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_25_26,
    prompt: '[25~26] 다음을 듣고 물음에 답하십시오. 남자의 중심 생각으로 알맞은 것을 고르십시오.',
    options: [
      '지역 상권 활성화는 주민의 일상을 해치지 않는 방식으로 추진되어야 한다.',
      '전통 시장 경쟁력을 높이려면 먹거리 부스 규모를 대폭 확대해야 한다.',
      '야시장 관광객 유치를 위해 심야 문화 공연 시간을 연장해야 한다.',
      '시장 시설 현대화는 지자체의 전액 예산 지원으로 이루어져야 한다.',
    ],
    correctIndex: 0,
    points: 2,
    explanation: 'Người nam khẳng định việc kích hoạt khu thương mại chỉ có thể duy trì bền vững khi không làm tổn hại đến đời sống thường nhật của cư dân xung quanh.',
  },
  {
    id: 't2-l-26',
    number: 26,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_25_26,
    prompt: '[25~26] 들은 내용과 일치하는 것을 고르십시오.',
    options: [
      '달빛 전통 시장 야시장은 개장한 지 오 년이 넘었다.',
      '야시장에서는 일회용품 쓰레기를 줄이기 위해 다회용기 대여소를 운영한다.',
      '밤 열 시 이후에는 공연 음향을 키워 축제 분위기를 높인다.',
      '야시장 운영 기준은 외부 컨설팅 업체가 단독으로 제정했다.',
    ],
    correctIndex: 1,
    points: 2,
    explanation: 'Chợ đêm đã lắp đặt trạm cho mượn đồ đựng dùng nhiều lần để giảm rác thải đồ dùng một lần và giới hạn âm thanh biểu diễn sau 10 giờ tối.',
  },
  {
    id: 't2-l-27',
    number: 27,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_27_28,
    prompt: '[27~28] 다음을 듣고 물음에 답하십시오. 여자가 남자에게 말하는 의도를 고르십시오.',
    options: [
      '집중 근무 시간 변경에 대한 부서원들의 불만을 전달하려고',
      '거래처 회의 일정을 오전에서 오후로 미루자고 제안하려고',
      '시차 출퇴근제 시범 운영을 연기해야 하는 이유를 설명하려고',
      '업무 차질 우려를 덜어 주며 시차 출퇴근제 신청을 권유하려고',
    ],
    correctIndex: 3,
    points: 2,
    explanation: 'Người nữ giải thích đã có khung giờ làm việc tập trung chung từ 10 giờ đến 16 giờ để trấn an nỗi lo của người nam và khuyên anh đăng ký chế độ đi làm lệch giờ.',
  },
  {
    id: 't2-l-28',
    number: 28,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_27_28,
    prompt: '[27~28] 들은 내용과 일치하는 것을 고르십시오.',
    options: [
      '이 부서는 이미 작년부터 시차 출퇴근제를 전면 시행하고 있다.',
      '집중 근무 시간은 오전 아홉 시부터 정오까지로 정해져 있다.',
      '남자는 대화를 나눈 뒤 오늘 시차 출퇴근제를 신청하기로 했다.',
      '남자는 아침에 운동 학원에 다니느라 출근 시간이 빠듯하다.',
    ],
    correctIndex: 2,
    points: 2,
    explanation: 'Sau khi biết có khung giờ làm việc tập trung cố định, người nam nói sẽ nộp đơn đăng ký chế độ đi làm lệch giờ ngay trong hôm nay.',
  },
  {
    id: 't2-l-29',
    number: 29,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_29_30,
    prompt: '[29~30] 다음을 듣고 물음에 답하십시오. 남자는 누구인지 고르십시오.',
    options: [
      '고문서 감정 평가사',
      '문화재 복원용 전통 한지 장인',
      '국립박물관 전시 기획자',
      '친환경 인쇄 기계 개발자',
    ],
    correctIndex: 1,
    points: 2,
    explanation: 'Người nam là nghệ nhân đã hơn 30 năm gắn bó với việc làm giấy truyền thống hanji chuyên dùng để phục chế cổ thư và tranh chữ xưa.',
  },
  {
    id: 't2-l-30',
    number: 30,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_29_30,
    prompt: '[29~30] 들은 내용과 일치하는 것을 고르십시오.',
    options: [
      '해외 박물관에서도 복원용으로 전통 한지를 주문하는 사례가 늘고 있다.',
      '전통 한지는 통풍이 잘되지 않아 별도의 습도 조절 장치가 필수적이다.',
      '기계로 대량 생산한 종이가 전통 한지보다 섬유질 결속력이 더 높다.',
      '남자는 최근 생산 효율을 위해 전통 제지 방식을 기계식으로 바꾸었다.',
    ],
    correctIndex: 0,
    points: 2,
    explanation: 'Người nam cho biết gần đây các bảo tàng nước ngoài công nhận tính bảo tồn của giấy hanji nên số trường hợp đặt mua trực tiếp giấy nguyên liệu phục chế ngày càng tăng.',
  },
  {
    id: 't2-l-31',
    number: 31,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_31_32,
    prompt: '[31~32] 다음을 듣고 물음에 답하십시오. 남자의 생각으로 알맞은 것을 고르십시오.',
    options: [
      '도심 폐선 부지에는 수익성이 높은 복합 쇼핑몰을 우선 유치해야 한다.',
      '교통 혼잡 해소를 위해 폐선 부지를 왕복 차선 도로로 확장해야 한다.',
      '폐선 부지를 녹지 보행 축으로 조성해 삶의 질과 도시 생태를 살려야 한다.',
      '도시 재생 사업은 민간 개발 업체에 전권을 위임해 속도를 높여야 한다.',
    ],
    correctIndex: 2,
    points: 2,
    explanation: 'Chuyên gia nam cho rằng nên nối trục cây xanh dọc tuyến đường sắt bỏ hoang để kết nối các khu dân cư bằng lối đi bộ, nâng cao chất lượng sống và sinh thái đô thị lâu dài.',
  },
  {
    id: 't2-l-32',
    number: 32,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_31_32,
    prompt: '[31~32] 남자의 태도로 알맞은 것을 고르십시오.',
    options: [
      '기존 연구 결과의 한계를 인정하며 판단을 유보하고 있다.',
      '양측의 개발 방안을 절충하여 단계적 추진을 제안하고 있다.',
      '상업 시설 유치 사례를 나열하며 경제적 파급 효과를 낙관하고 있다.',
      '단기 수익 위주의 개발 논리를 비판하며 공원 조성의 타당성을 설득하고 있다.',
    ],
    correctIndex: 3,
    points: 2,
    explanation: 'Người nam phê phán lối tiếp cận chỉ nhìn vào lợi nhuận phát triển ngắn hạn (gây kẹt xe, đảo nhiệt) và thuyết phục tính đúng đắn của phương án làm công viên tuyến tính.',
  },
  {
    id: 't2-l-33',
    number: 33,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_33_34,
    prompt: '[33~34] 다음을 듣고 물음에 답하십시오. 무엇에 대한 내용인지 고르십시오.',
    options: [
      '야간 식사가 신체 대사와 수면에 미치는 부정적 영향',
      '연령대별로 권장되는 하루 적정 섭취 열량 기준',
      '불면증 완화에 도움을 주는 저녁 운동 방법',
      '소화 효소 분비를 촉진하는 발효 식품의 종류',
    ],
    correctIndex: 0,
    points: 2,
    explanation: 'Đoạn phát thanh giải thích dựa trên nghiên cứu nhịp sinh học về tác động tiêu cực của việc ăn khuya đối với quá trình trao đổi chất, giấc ngủ và kiểm soát cơn thèm ăn.',
  },
  {
    id: 't2-l-34',
    number: 34,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_33_34,
    prompt: '[33~34] 들은 내용과 일치하는 것을 고르십시오.',
    options: [
      '열량이 같다면 음식을 먹는 시각은 대사 반응에 영향을 주지 않는다.',
      '밤에는 인슐린 분비가 줄고 신체가 에너지를 저장하는 상태로 바뀐다.',
      '늦은 식사는 수면 중 체온 조절을 도와 깊은 잠을 유도한다.',
      '숙면을 위해서는 잠들기 한 시간 전에 가벼운 식사를 하는 것이 좋다.',
    ],
    correctIndex: 1,
    points: 2,
    explanation: 'Bài nghe nêu rõ khi về đêm, enzyme tiêu hóa và insulin tiết ra ít hơn, đồng thời cơ thể chuyển sang trạng thái tích trữ thay vì tiêu hao năng lượng.',
  },
  {
    id: 't2-l-35',
    number: 35,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_35_36,
    prompt: '[35~36] 다음을 듣고 물음에 답하십시오. 남자가 무엇을 하고 있는지 고르십시오.',
    options: [
      '사회적 기업 창업 공모전의 심사 기준 변경을 공지하고 있다.',
      '청년 창업가들에게 투자 유치 제안서 작성법을 강의하고 있다.',
      '재단 예산 삭감으로 인한 지원 사업 축소에 대해 해명하고 있다.',
      '수상 기업들의 성과를 격려하고 재단의 후속 지원을 약속하고 있다.',
    ],
    correctIndex: 3,
    points: 2,
    explanation: 'Trong bài phát biểu tại lễ trao giải, người nam chúc mừng, khích lệ thành quả của 12 doanh nghiệp xã hội trẻ đạt giải và cam kết quỹ sẽ hỗ trợ tiếp trong 3 năm tới.',
  },
  {
    id: 't2-l-36',
    number: 36,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_35_36,
    prompt: '[35~36] 들은 내용과 일치하는 것을 고르십시오.',
    options: [
      '청년 사회적 기업가상 시상식은 올해 처음으로 개최되었다.',
      '올해 수상 기업들은 모두 환경 기술 분야에서만 선정되었다.',
      '재단은 수상 기업들에 향후 삼 년간 판로 개척과 투자 연계를 지원할 예정이다.',
      '남자는 이윤 추구와 사회적 가치 실현을 동시에 달성하기 어렵다고 본다.',
    ],
    correctIndex: 2,
    points: 2,
    explanation: 'Người phát biểu khẳng định quỹ sẽ hỗ trợ mở rộng đầu ra tiêu thụ và kết nối đầu tư tiếp nối trong suốt 3 năm tới cho các doanh nghiệp đạt giải.',
  },
  {
    id: 't2-l-37',
    number: 37,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_37_38,
    prompt: '[37~38] 다음을 듣고 물음에 답하십시오. 여자의 중심 생각으로 알맞은 것을 고르십시오.',
    options: [
      '상습적인 질서 위반 행위에는 예외 없이 과태료를 부과해야 한다.',
      '처벌 강화보다 자발적인 행동 변화를 유도하는 환경 설계가 우선되어야 한다.',
      '단속 인력을 확충하여 공공장소의 안전 관리 사각지대를 없애야 한다.',
      '시민 의식 개선을 위해 학교 교육에서 공중도덕 교육을 의무화해야 한다.',
    ],
    correctIndex: 1,
    points: 2,
    explanation: 'Người nữ lập luận rằng thay vì tăng mức phạt và tốn chi phí giám sát, cần ưu tiên thiết kế môi trường vật lý tinh tế để dẫn dắt người dân tự giác chọn hành vi đúng.',
  },
  {
    id: 't2-l-38',
    number: 38,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_37_38,
    prompt: '[37~38] 들은 내용과 일치하는 것을 고르십시오.',
    options: [
      '재활용 수거함 투입구 모양을 품목에 맞게 바꾸자 위반 건수가 절반 이하로 줄었다.',
      '여자는 과태료를 인상해도 일시적인 억제 효과조차 전혀 없다고 본다.',
      '지하철 환승 통로의 보행 유도선 설치는 예산 부족으로 중단되었다.',
      '남자는 단속보다 자율적인 캠페인이 더 효과적이라고 주장하고 있다.',
    ],
    correctIndex: 0,
    points: 2,
    explanation: 'Người nữ dẫn chứng thực tế rằng khi kẻ vạch dẫn hướng theo màu ở lối chuyển tàu hoặc đổi hình dạng miệng thùng rác tái chế theo từng loại, số vụ vi phạm đã giảm xuống dưới một nửa.',
  },
  {
    id: 't2-l-39',
    number: 39,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_39_40,
    prompt: '[39~40] 다음을 듣고 물음에 답하십시오. 이 담화 앞의 내용으로 알맞은 것을 고르십시오.',
    options: [
      '대도시 공유 업무 공간의 임대료 상승 원인',
      '농촌 지역 빈집 철거 사업의 구체적인 절차',
      '기존 정주 인구 확대 중심 지방 인구 정책의 한계',
      '계절별 지역 축제 관광객 수의 연도별 증가 추이',
    ],
    correctIndex: 2,
    points: 2,
    explanation: 'Câu mở đầu của người nam ("Như đã xem xét ở phần trước, việc các thành phố vừa và nhỏ ở địa phương tăng dân số thường trú chỉ bằng khuyến sinh hay thu hút doanh nghiệp đang bộc lộ giới hạn rõ rệt") cho thấy nội dung ngay trước đó bàn về hạn chế của chính sách dân số địa phương truyền thống.',
  },
  {
    id: 't2-l-40',
    number: 40,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_39_40,
    prompt: '[39~40] 들은 내용과 일치하는 것을 고르십시오.',
    options: [
      '관계 인구는 지역에 주민등록을 옮겨 영구 거주하는 사람만을 뜻한다.',
      '여자는 일회성 관광객 유치가 관계 인구 확보보다 파급력이 크다고 본다.',
      '원격 근무자의 체류는 지역 공동체 활성화에 별다른 도움이 되지 않는다.',
      '여자는 빈집을 단기 체류형 공유 업무 공간으로 개조할 필요가 있다고 본다.',
    ],
    correctIndex: 3,
    points: 2,
    explanation: 'Người nữ đề xuất cải tạo nhà bỏ trống thành không gian làm việc chung lưu trú ngắn hạn và xây dựng chương trình giao lưu kết nối cư dân địa phương với người lưu trú.',
  },
  {
    id: 't2-l-41',
    number: 41,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_41_42,
    prompt: '[41~42] 다음을 듣고 물음에 답하십시오. 강연의 중심 생각으로 알맞은 것을 고르십시오.',
    options: [
      '미완성 과업의 구체적 실행 계획을 기록해 두면 인지 부담을 줄이고 집중력을 회복할 수 있다.',
      '기억력을 향상하려면 중요한 일일수록 메모에 의존하지 말고 반복해서 암기해야 한다.',
      '여러 과업을 동시에 번갈아 처리해야 작업 기억의 처리 용량을 넓힐 수 있다.',
      '긴장감이 높아질수록 업무 완성도가 올라가므로 마감 직전에 집중하는 것이 유리하다.',
    ],
    correctIndex: 0,
    points: 2,
    explanation: 'Bài giảng nhấn mạnh rằng việc ghi chép kế hoạch thực hiện cụ thể cho công việc dang dở ("buông bỏ nhận thức") giúp giảm gánh nặng bộ nhớ làm việc và khôi phục sự tập trung.',
  },
  {
    id: 't2-l-42',
    number: 42,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_41_42,
    prompt: '[41~42] 들은 내용과 일치하는 것을 고르십시오.',
    options: [
      '자이가르니크 효과는 완료된 과업이 미완성 과업보다 더 오래 기억되는 현상이다.',
      '과업을 완전히 끝마치기 전에는 뇌의 작업 기억 부담을 줄일 방법이 없다.',
      '실행 계획을 글로 적어 두면 뇌가 해당 과업을 잠시 잊어도 안전하다고 인식한다.',
      '처리할 일이 많을수록 기록보다 머릿속으로 순서를 되뇌는 편이 효과적이다.',
    ],
    correctIndex: 2,
    points: 2,
    explanation: 'Theo kết quả thực nghiệm nêu trong bài giảng, chỉ riêng việc viết kế hoạch thực hiện cụ thể ra giấy cũng khiến não bộ nhận thức rằng tạm quên việc đó đi vẫn an toàn nên giảm hẳn gánh nặng bộ nhớ.',
  },
  {
    id: 't2-l-43',
    number: 43,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_43_44,
    prompt: '[43~44] 다음을 듣고 물음에 답하십시오. 다큐멘터리의 중심 내용으로 알맞은 것을 고르십시오.',
    options: [
      '심해 광물 자원 채굴이 해양 수질 오염에 미치는 영향',
      '태양 빛 없이 화학 에너지로 유지되는 심해 열수구 생태계의 발견과 의의',
      '수심에 따른 해수 온도 변화와 표층 어류의 이동 경로',
      '해저 지각 변동으로 인한 해일 발생 원리와 조기 경보 기술',
    ],
    correctIndex: 1,
    points: 2,
    explanation: 'Nội dung trọng tâm của phim tài liệu là sự phát hiện và ý nghĩa khoa học của hệ sinh thái miệng phun thủy nhiệt dưới biển sâu tồn tại nhờ năng lượng tổng hợp hóa học thay vì ánh sáng mặt trời.',
  },
  {
    id: 't2-l-44',
    number: 44,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_43_44,
    prompt: '[43~44] 들은 내용과 일치하는 것을 고르십시오.',
    options: [
      '심해 열수구 주변 생물들은 약한 태양 빛을 이용해 광합성으로 유기물을 얻는다.',
      '독성 황화수소가 분출되는 열수구 근처에는 박테리아 외에 대형 생물이 살지 못한다.',
      '해저 열수구의 존재는 일천구백칠십년대 이전부터 널리 알려져 있었다.',
      '열수구 생태계의 공생 박테리아는 황화수소를 산화시켜 화학 에너지를 얻는다.',
    ],
    correctIndex: 3,
    points: 2,
    explanation: 'Bài thuyết minh giải thích bí mật của quần thể sinh vật quanh miệng phun thủy nhiệt nằm ở vi khuẩn cộng sinh tạo ra năng lượng hóa học bằng cách oxy hóa hydro sunfua.',
  },
  {
    id: 't2-l-45',
    number: 45,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_45_46,
    prompt: '[45~46] 다음을 듣고 물음에 답하십시오. 강연의 중심 생각으로 알맞은 것을 고르십시오.',
    options: [
      '전통 향촌 자치 기구는 이상적 규범뿐 아니라 계층 간 이해관계와 권력 작동까지 입체적으로 평가해야 한다.',
      '조선 중기 향약과 사창 제도는 농민의 경제적 자립을 실현한 완벽한 복지 제도였다.',
      '향촌 공동체 전통을 오늘날 지방 자치 제도에 원형 그대로 복원하여 적용해야 한다.',
      '사료에 기록된 향약 규약은 실제 운영과 무관한 선언적 문서에 불과하므로 연구 가치가 낮다.',
    ],
    correctIndex: 0,
    points: 2,
    explanation: 'Bài giảng lịch sử kết luận rằng khi đánh giá các thiết chế tự quản hương thôn thời Joseon như hương ước và xã thương, không nên chỉ dừng ở chuẩn mực lý tưởng mà phải xem xét đa chiều cả quan hệ lợi ích giai tầng và cơ chế vận hành quyền lực.',
  },
  {
    id: 't2-l-46',
    number: 46,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_45_46,
    prompt: '[45~46] 들은 내용과 일치하는 것을 고르십시오.',
    options: [
      '향약과 사창 제도는 흉년 구휼이나 공동체 결속에 전혀 기여하지 못했다.',
      '향약이 재지 사족의 기득권 유지와 하층민 통제 수단으로 변질된 사례도 있었다.',
      '사창의 곡식 대여는 언제나 무이자로만 운영되어 농민 부담을 완전히 해소했다.',
      '향약에서는 어떠한 경우에도 구성원에 대한 처벌이 허용되지 않았다.',
    ],
    correctIndex: 1,
    points: 2,
    explanation: 'Bài giảng chỉ ra rằng bên cạnh mặt tích cực tương trợ, thực tế sử liệu cho thấy quy ước hương ước không ít khi biến tướng thành công cụ duy trì đặc quyền của sĩ tộc địa phương và kiểm soát tầng lớp dưới.',
  },
  {
    id: 't2-l-47',
    number: 47,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_47_48,
    prompt: '[47~48] 다음을 듣고 물음에 답하십시오. 남자의 태도로 가장 알맞은 것을 고르십시오.',
    options: [
      '공공 행정의 인공지능 도입을 전면 중단할 것을 강경하게 요구하고 있다.',
      '알고리즘 의사 결정이 가져올 행정 비용 절감 효과를 낙관적으로 전망하고 있다.',
      '해외 공공 기관의 인공지능 도입 사례를 객관적으로 비교하는 데 그치고 있다.',
      '효율성 위주의 성급한 도입을 경계하며 투명성과 책임 장치 마련을 촉구하고 있다.',
    ],
    correctIndex: 3,
    points: 2,
    explanation: 'Diễn giả cảnh giác trước việc vội vã đưa AI vào hành chính công chỉ vì hiệu suất và kêu gọi phải thiết lập thể chế minh bạch tiêu chí, kiểm chứng độc lập cùng nguyên tắc trách nhiệm cuối cùng thuộc về con người.',
  },
  {
    id: 't2-l-48',
    number: 48,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_47_48,
    prompt: '[47~48] 들은 내용과 일치하는 것을 고르십시오.',
    options: [
      '공공 행정 분야에서는 아직 인공지능 의사 결정 시스템이 활용되지 않고 있다.',
      '과거 데이터를 학습한 알고리즘은 사회적 편향으로부터 완전히 자유롭다.',
      '판단 근거가 불투명하면 시민이 행정 처분에 이의를 제기할 권리가 제약될 수 있다.',
      '남자는 알고리즘의 최종 결정에 대해 인간이 책임을 질 필요는 없다고 본다.',
    ],
    correctIndex: 2,
    points: 2,
    explanation: 'Bài phát biểu chỉ rõ khi căn cứ phán đoán của thuật toán thiếu minh bạch, ngay cả quyền khiếu nại của công dân trước các quyết định hành chính bất công cũng bị hạn chế trên thực tế.',
  },
  {
    id: 't2-l-49',
    number: 49,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_49_50,
    prompt: '[49~50] 다음을 듣고 물음에 답하십시오. 강연의 중심 생각으로 알맞은 것을 고르십시오.',
    options: [
      '자연과 호흡하며 여백의 가치를 살린 전통 공간 철학은 현대 도시 건축에 중요한 성찰을 준다.',
      '초고밀도 도시 문제를 해결하려면 서구의 기념비적 건축 양식을 적극 수용해야 한다.',
      '전통 정자와 사찰 누각의 보존을 위해 관람객의 내부 출입을 엄격히 제한해야 한다.',
      '현대 건축의 에너지 효율을 높이려면 외부 자연과의 개방성을 최소화해야 한다.',
    ],
    correctIndex: 0,
    points: 2,
    explanation: 'Bài giảng mỹ học kiến trúc khẳng định triết lý không gian truyền thống Hàn Quốc đề cao khoảng trống (여백) và sự giao hòa với bối cảnh tự nhiên (차경) là nguồn suy ngẫm quý giá cho kiến trúc đô thị siêu mật độ hiện đại.',
  },
  {
    id: 't2-l-50',
    number: 50,
    kind: 'mcq',
    section: 'listening',
    audioText: AUDIO_49_50,
    prompt: '[49~50] 들은 내용과 일치하는 것을 고르십시오.',
    options: [
      '한국 전통 건축의 차경은 외부 경관을 차단해 실내 집중도를 높이는 기법이다.',
      '전통 건축의 마당은 무엇으로 채우기보다 빛과 바람, 움직임이 머무는 여백으로 남겨 두었다.',
      '서구의 기념비적 건축은 외관의 비례보다 자연 지형에 순응하는 비움을 중시했다.',
      '여자는 전통 공간 철학이 오늘날의 도시 건축 환경에는 더 이상 유효하지 않다고 본다.',
    ],
    correctIndex: 1,
    points: 2,
    explanation: 'Bài giảng nêu rõ sân (마당) trong kiến trúc truyền thống không phải khu vườn lấp đầy vật thể mà được để lại như một khoảng trống cho ánh sáng, gió và chuyển động của con người dừng chân rồi lướt qua.',
  },
];
