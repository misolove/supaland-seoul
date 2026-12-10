export type Lang = 'en' | 'ko'

const LANG_KEY = 'supaland:lang'

function detect(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY)
    if (saved === 'en' || saved === 'ko') return saved
  } catch {
    /* storage blocked */
  }
  return navigator.language?.toLowerCase().startsWith('ko') ? 'ko' : 'en'
}

export const lang: Lang = detect()

export function switchLang() {
  try {
    localStorage.setItem(LANG_KEY, lang === 'ko' ? 'en' : 'ko')
  } catch {
    /* storage blocked */
  }
  location.reload()
}

const dict = {
  tagline: { ko: '이 방의 모두가 한 공원에. 오늘 만든 프로젝트가 놀이기구가 돼요', en: 'Everyone in this room, in one live park. Every project becomes a ride' },
  noRide: { ko: '님은 아직 놀이기구가 없어요. 세워보라고 말해주세요!', en: 'has no ride yet. Tell them to open one!' },
  nickPlaceholder: { ko: '닉네임 (실명 아니어도 OK)', en: 'Nickname (no real name needed)' },
  enter: { ko: '입장하기 →', en: 'Enter the park →' },
  lobbyHint: { ko: '사진 없이 아바타만 써요 · 가입 없이 익명 입장', en: 'Avatars only, no photos · anonymous, no sign-up' },
  online: { ko: '명 접속', en: ' online' },
  rides: { ko: '개 놀이기구', en: ' rides' },
  empty1: { ko: '아직 놀이기구가 없어요', en: 'No rides yet' },
  empty2: { ko: '첫 번째 개장의 주인공이 되어보세요 👇', en: 'Be the first to open one 👇' },
  topRides: { ko: '🏆 인기 놀이기구', en: '🏆 Top rides' },
  waiting: { ko: '첫 놀이기구를 기다리는 중…', en: 'Waiting for the first ride…' },
  sayPlaceholder: { ko: '말풍선으로 인사하기…', en: 'Say hi…' },
  build: { ko: '🏗 내 프로젝트로 놀이기구 세우기', en: '🏗 Turn my project into a ride' },
  edit: { ko: '🛠 내 놀이기구 고치기', en: '🛠 Edit my ride' },
  buildTitle: { ko: '내 프로젝트로 놀이기구 세우기', en: 'Turn your project into a ride' },
  editTitle: { ko: '내 놀이기구 고치기', en: 'Edit your ride' },
  buildHint: { ko: '지금 서 있는 자리에 세워져요', en: 'It opens right where you stand' },
  editHint: { ko: '지금 서 있는 자리로 옮겨져요', en: 'It moves to where you stand' },
  projectName: { ko: '프로젝트 이름', en: 'Project name' },
  oneLiner: { ko: '한 줄 소개 (최대 120자)', en: 'One-line pitch (max 120)' },
  projectUrl: { ko: '프로젝트 URL (선택)', en: 'Project URL (optional)' },
  cancel: { ko: '취소', en: 'Cancel' },
  save: { ko: '저장', en: 'Save' },
  saving: { ko: '짓는 중…', en: 'Building…' },
  open: { ko: '개장하기 🎉', en: 'Open it 🎉' },
  opened: { ko: '개장! 🎉 모두의 화면에 방금 나타났어요', en: 'Opened! 🎉 It just appeared on everyone’s screen' },
  edited: { ko: '놀이기구를 고쳤어요 🛠', en: 'Ride updated 🛠' },
  ride: { ko: '🎟 탑승하기', en: '🎟 Ride it' },
  cheer: { ko: '🎉 응원하기', en: '🎉 Cheer' },
  cheered: { ko: '응원 완료 ✓', en: 'Cheered ✓' },
  close: { ko: '닫기', en: 'Close' },
  you: { ko: '나', en: 'you' },
  best: { ko: '최고!', en: 'is awesome!' },
  enterFailed: { ko: '입장 실패: ', en: 'Could not enter: ' },
  cheerFailed: { ko: '응원 실패: ', en: 'Cheer failed: ' },
  joined: { ko: '님이 입장했어요! 🎉', en: 'just entered the park! 🎉' },
  chargeTitle: { ko: '다 같이 🎆 누르면 대형 불꽃쇼!', en: 'Tap 🎆 together for a mega show!' },
  megaShow: { ko: '🎆🎆🎆 대형 불꽃쇼! 🎆🎆🎆', en: '🎆🎆🎆 MEGA FIREWORKS SHOW! 🎆🎆🎆' },
  vote: { ko: '🗳 투표하기', en: '🗳 Vote' },
  invite: { ko: '📱 친구 부르기', en: '📱 Invite friends' },
  inviteHint: { ko: '카메라로 QR을 스캔하면 바로 입장해요', en: 'Scan the QR code with your camera to join' },
  inviteQrAlt: { ko: '입장 QR 코드', en: 'QR code to join' },
} satisfies Record<string, Record<Lang, string>>

export const QUICK_LINES: Record<Lang, string[]> = {
  en: ['My demo only works on localhost 😅', 'Vote for me pls 🥺', 'Who has pizza? 🍕', 'AI wrote all my code 🤖', 'Come ride my project! 🎢', 'RLS is my love language 💚'],
  ko: ['내 데모는 localhost에서만 돼요 😅', '투표 부탁해요 🥺', '피자 어디 있어요? 🍕', '코드는 AI가 다 짰어요 🤖', '내 놀이기구 타러 와요! 🎢', 'RLS가 제 사랑의 언어예요 💚'],
}

export function t(key: keyof typeof dict) {
  return dict[key][lang]
}

export function openedNotice(icon: string, builder: string, name: string) {
  return lang === 'ko' ? `${icon} ${builder}님의 "${name}" 개장!` : `${icon} ${builder} just opened "${name}"!`
}
