# 🎡 SupaLand

**오늘 만든 프로젝트가 놀이기구가 되는 실시간 놀이공원.** *Don't just attend. Play together.*

Built live at **Supabase Builder Day × Devin: Seoul** (2026-12-10), from the official start at 19:27 KST.

- 아바타를 고르고 익명으로 입장 → 공원을 걸으며 말풍선·이모트로 인사
- **내 프로젝트로 놀이기구 세우기** → 모든 접속자 화면에 실시간 개장
- 다른 놀이기구에 들러 탑승(프로젝트 링크)하고 🎉 응원 → 응원이 쌓일수록 놀이기구가 커짐

## Supabase
| 기능 | 용도 |
|---|---|
| Auth (Anonymous) | 가입 없이 입장, 사람마다 실제 `auth.uid()` |
| Database + RLS | `attractions`(1인 1기구, 본인만 수정) · `cheers`(1인 1응원). 응원 수는 트리거만 변경 가능 |
| Realtime Presence | 지금 공원에 있는 사람 |
| Realtime Broadcast | 이동·말풍선·이모트 (DB에 쓰지 않는 일시 이벤트) |
| Realtime Postgres Changes | 놀이기구 개장·응원 수 실시간 반영 |

## Run
```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Built with Claude Code + Devin. Unofficial fan project, not affiliated with Supabase.
