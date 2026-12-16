#!/usr/bin/env bash
# مذكرة التفوق — تشغيل تحديث البيانات فورًا
# الطريقة 1 (بأي وكيل عندنا، بدون أي توكن):
#   عدّل trigger.txt (أي محتوى جديد) واعمله commit — الأكشن بيبدأ في ثواني.
# الطريقة 2 (لو توفر توكن جيت هاب):
#   GITHUB_TOKEN=xxx ./trigger-update.sh
set -euo pipefail
REPO="sayedalaeraj/mozkrat"
WF="update-data.yml"

if [ -n "${GITHUB_TOKEN:-}" ]; then
  curl -sS -X POST \
    -H "Authorization: Bearer $GITHUB_TOKEN" \
    -H "Accept: application/vnd.github+json" \
    "https://api.github.com/repos/$REPO/actions/workflows/$WF/dispatches" \
    -d '{"ref":"main"}' -w '\nHTTP %{http_code}\n'
  echo "اتشغل: https://github.com/$REPO/actions/workflows/$WF"
  exit 0
fi

cat <<'MSG'
مفيش توكن. الطرق المتاحة:
1) كوميت على trigger.txt (الأكشن بيبدأ في ثواني):
   https://github.com/sayedalaeraj/mozkrat/edit/main/trigger.txt
2) تشغيل يدوي:
   https://github.com/sayedalaeraj/mozkrat/actions/workflows/update-data.yml
MSG
