---
description: "O'zgarishlarni loyiha qoidalari bo'yicha ko'rib chiqadi (code-reviewer va security-auditor)"
argument-hint: "[branch, commit yoki fayl]"
---

Tekshiriladigan narsa: $ARGUMENTS

Yuqorida hech narsa ko'rsatilmagan bo'lsa, commit qilinmagan o'zgarishlarni ol (`git status --short`, `git diff HEAD`). Ular bo'lmasa, `main` dan farqni ol (`git diff main...HEAD`). U ham bo'sh bo'lsa, tekshiradigan narsa yo'qligini ayt va to'xta.

1. `code-reviewer` agentini ishga tushir va unga aynan qaysi o'zgarishni tekshirishni ayt.
2. O'zgarish auth, middleware, rol, token, cookie, env, Docker yoki `package.json` ga tegsa, `security-auditor` agentini ham parallel ishga tushir.
3. Har bir topilmani koddan o'zing tekshir. Tasdiqlanmaganini tashla, takrorini birlashtir.

Natijani jiddiyligi bo'yicha bitta ro'yxat qilib ber: fayl va qator, qachon buziladi, qanday tuzatiladi. Oxirida bir jumlada ayt: shu holatda commit qilsa bo'ladimi yoki yo'qmi.

So'ralmasa, kodni o'zgartirma.
