export type StaticPage = { slug: string; titleAr: string; titleEn: string; bodyAr: string; bodyEn: string };
export const PAGES: StaticPage[] = [
  {
    slug: "about",
    titleAr: "من نحن",
    titleEn: "About us",
    bodyAr: `## منصة واحدة للرياضة والتغذية
BODA FITNESS منصة عربية للتمارين واللياقة والتغذية. الهدف إن أي حد — مبتدئ أو متوسط أو متقدم، راجل أو بنت — يلاقي شرح واضح لكل حركة، ونظام غذائي متوازن، وجدول يناسب أيامه.

## إيه اللي بنعمله
- مكتبة تمارين، كل تمرين بصفحة كاملة: خطوات، تنفس، أخطاء شائعة، وقاية من الإصابة، بدائل، ونسخة للمبتدئين.
- أنظمة غذائية مبنية على التغذية المتوازنة، بدون تجويع ولا مكملات.
- جداول تدريب بأيام راحة واضحة، وقابلة للتعديل على مستواك.
- حاسبة احتياج تقديرية (Mifflin-St Jeor) تحوّل الأرقام لحصص على نظام حقيقي.

## إيه اللي مش بنعمله
- مفيش وعود بنتائج سريعة، ومفيش تخسيس موضعي لمنطقة معينة.
- مش بنبيع مكملات ولا بنوصي بيها من غير مختص.
- مش بنقارن أجسام الناس ولا بنحكم على صحتك من الطول والوزن.`,
    bodyEn: `## One platform for training and nutrition
BODA FITNESS is an Arabic-first platform for training, fitness and nutrition. It is built so anyone, beginner to advanced, can find a clear explanation of every movement, a balanced nutrition plan, and a program that fits their week.

## What we do
- An exercise library where every movement has a full page: steps, breathing, common mistakes, injury prevention, alternatives and a beginner version.
- Nutrition plans built on balanced eating, with no starvation and no supplements.
- Training programs with clear rest days, adjustable to your level.
- An estimated-needs calculator (Mifflin-St Jeor) that turns the numbers into portions on a real plan.

## What we do not do
- No fast-result promises and no spot reduction.
- No supplement selling or recommending without a professional.
- No body comparison, and no judging your health from height and weight alone.`,
  },
  {
    slug: "contact",
    titleAr: "اتصل بنا",
    titleEn: "Contact",
    bodyAr: `## تواصل معنا
لو عندك سؤال عن تمرين، أو ملاحظة على المحتوى، أو اقتراح، اكتب لنا من الفورم تحت. الرسائل بتوصل لإدارة المنصة وبتتراجع.

## للاستفسارات الطبية
المنصة تعليمية. أي خطة شخصية أو مرتبطة بتغيير الوزن أو حالة طبية لازم تكون تحت إشراف مختص تغذية أو طبيب.`,
    bodyEn: `## Get in touch
If you have a question about an exercise, a correction, or a suggestion, use the form below. Messages reach the platform admin and are reviewed.

## Medical questions
This platform is educational. Any personal plan, weight-change plan or medical condition belongs under a dietitian or doctor.`,
  },
  {
    slug: "faq",
    titleAr: "الأسئلة الشائعة",
    titleEn: "FAQ",
    bodyAr: `## هل المنصة مجانية؟
نعم. كل المحتوى المنشور متاح، والحساب مجاني.

## هل محتاج جيم؟
لا. فيه قسم كامل لتمارين المنزل بوزن الجسم، وقسم للجيم لو بتتمرن في جيم.

## إزاي أبدأ؟
اعمل حساب، كمّل بياناتك، وبعدها افتح جدول المبتدئين أو ابدأ من مكتبة التمارين. أول أسبوع خُد الأوزان خفيفة.

## الأرقام في الحاسبة دقيقة؟
هي تقديرات بمعادلة معروفة (Mifflin-St Jeor) ومعامل نشاط. مش تحليل جسم ولا قياس مباشر، والنتيجة تختلف من شخص لآخر.

## فين الفيديوهات؟
خانة الفيديو جاهزة في كل تمرين وفي مكتبة الفيديوهات، وتظهر أول ما يترفع فيديو من إدارة المنصة. مش بنحط فيديوهات مش بتاعتنا.

## نسيت كلمة المرور
من صفحة «نسيت كلمة المرور» ابعت طلب، وإدارة المنصة تبعتلك رابط إعادة التعيين.`,
    bodyEn: `## Is the platform free?
Yes. All published content is available and accounts are free.

## Do I need a gym?
No. There is a full home section using bodyweight, plus a gym section if you train in one.

## How do I start?
Create an account, complete your details, then open the beginner program or start from the library. Keep weights light the first week.

## Are the calculator numbers exact?
They are estimates from a known equation (Mifflin-St Jeor) with an activity factor. Not a body scan, not a direct measurement; results vary between people.

## Where are the videos?
The video slot is ready on every exercise and in the video library, and appears as soon as a video is uploaded from the admin panel. We do not embed other people's videos.

## I forgot my password
Use the "Forgot password" page to send a request; the platform admin sends you a reset link.`,
  },
  {
    slug: "privacy",
    titleAr: "سياسة الخصوصية",
    titleEn: "Privacy policy",
    bodyAr: `## البيانات اللي بنجمعها
الاسم، البريد الإلكتروني، وكلمة مرور مشفّرة (scrypt) — مش بنخزن كلمة المرور نفسها. وبيانات الملف الشخصي اللي تختار تدخلها: العمر، الجنس، الطول، الوزن، مستوى النشاط، الخبرة، مكان التمرين، أيام التدريب، والقيود الغذائية.

## ليه بنجمعها
عشان نظبط المحتوى على مستواك، ونحسب احتياجك التقديري، ونحفظ التمارين والأنظمة اللي بتحبها.

## المشاركة
مش بنبيع بياناتك ولا بنشاركها مع طرف تالت. مفيش إعلانات ولا تتبع لأطراف خارجية.

## الحذف
تقدر تطلب حذف حسابك من صفحة «اتصل بنا»، وبياناتك بتتحذف من قاعدة البيانات.

## الكوكيز
كوكي واحد للجلسة (httpOnly)، وكوكي للغة المختارة، وتخزين محلي لاختيار الوضع الليلي/النهاري.`,
    bodyEn: `## What we collect
Name, email and a hashed password (scrypt) — never the password itself. Plus whatever profile details you choose to add: age, sex, height, weight, activity level, experience, training place, training days and dietary restrictions.

## Why
To fit content to your level, compute your estimated needs, and save the exercises and plans you keep.

## Sharing
We do not sell or share your data with third parties. No ads and no third-party tracking.

## Deletion
Request account deletion from the Contact page and your data is removed from the database.

## Cookies
One session cookie (httpOnly), one for your language choice, and local storage for the light/dark preference.`,
  },
  {
    slug: "terms",
    titleAr: "شروط الاستخدام",
    titleEn: "Terms of use",
    bodyAr: `## الاستخدام
المنصة للاستخدام الشخصي. ممنوع إعادة نشر المحتوى تجاريًا بدون إذن.

## مسؤوليتك
التمرين بمسؤوليتك. لو عندك إصابة أو حالة صحية أو بتاخد أدوية، راجع طبيب قبل ما تبدأ. التوقف عن التمرين عند ألم حاد أو دوخة أو ضيق نفس.

## الحساب
انت مسؤول عن سرية كلمة المرور وعن أي نشاط على حسابك.

## المحتوى
بنحاول يكون كل محتوى دقيق ومحدّث، لكن المحتوى تعليمي ومش بديل عن تشخيص أو علاج.

## التعديلات
ممكن نحدّث المنصة أو الشروط، والاستخدام بعد التحديث يعتبر موافقة.`,
    bodyEn: `## Use
For personal use. Republishing content commercially without permission is not allowed.

## Your responsibility
You train at your own responsibility. With an injury, a health condition or medication, see a doctor first. Stop if you feel sharp pain, dizziness or shortness of breath.

## Account
You are responsible for keeping your password private and for activity on your account.

## Content
We aim for accurate, current content, but it is educational and not a substitute for diagnosis or treatment.

## Changes
We may update the platform or these terms; continued use after an update means acceptance.`,
  },
  {
    slug: "disclaimer",
    titleAr: "إخلاء المسؤولية الطبية",
    titleEn: "Medical disclaimer",
    bodyAr: `## المحتوى تعليمي
كل ما في BODA FITNESS من تمارين وأنظمة غذائية وحسابات سعرات هو محتوى تعليمي عام، ومش تشخيص ولا علاج ولا استشارة طبية أو تغذوية شخصية.

## قبل ما تبدأ
- لو عندك حالة قلب أو ضغط أو سكر أو إصابة أو حمل، أو بتاخد أدوية، راجع طبيب قبل أي برنامج.
- لو حسّيت بألم في الصدر، دوخة، دوار، أو ضيق نفس، وقف فورًا واطلب مساعدة طبية.
- التمارين بالبار والأوزان الحرة تحتاج إشراف أو شخص متابع أول مرة.

## الأنظمة الغذائية
الأنظمة هنا متوازنة وتعليمية. أي خطة شخصية، أو خطة مرتبطة بتغيير الوزن، أو حالة طبية، لازم تكون تحت إشراف مختص تغذية. مفيش تجويع، ولا حرمان، ولا مكملات بدون ضرورة واستشارة.

## الطول والوزن
الطول والوزن لوحدهم مش مقياس لصحتك، ومش بنستخدمهم للحكم عليك. الحاسبة بتقدّر احتياجك بمعادلة معروفة، والنتيجة تقديرية.

## المسؤولية
استخدامك للمحتوى على مسؤوليتك، والمنصة مش مسؤولة عن أي إصابة أو ضرر ناتج عن تطبيق المحتوى بدون إشراف مناسب.`,
    bodyEn: `## Educational content
Everything on BODA FITNESS — exercises, nutrition plans and calorie figures — is general educational content. It is not diagnosis, treatment or personal medical or dietetic advice.

## Before you start
- With a heart condition, blood pressure, diabetes, an injury or pregnancy, or if you take medication, see a doctor before any program.
- If you feel chest pain, dizziness, light-headedness or shortness of breath, stop and get medical help.
- Barbell and free-weight work needs supervision or a spotter the first time.

## Nutrition
The plans here are balanced and educational. Any personal plan, weight-change plan or medical condition belongs under a dietitian. No starvation, no deprivation, no supplements without need and advice.

## Height and weight
Height and weight alone are not a measure of your health and are not used to judge you. The calculator estimates needs with a known equation; the result is an estimate.

## Liability
You use the content at your own responsibility; the platform is not liable for injury or harm from applying it without suitable supervision.`,
  },
  {
    slug: "coaches",
    titleAr: "المدربون والمختصون",
    titleEn: "Coaches & specialists",
    bodyAr: `## صفحة المدربين
المنصة بتفتح مجال للمدربين المعتمدين وأخصائيي التغذية للانضمام كمحتوى مراجع.

## الوضع الحالي بصراحة
مفيش مدرب أو مختص متعاقد مع المنصة لحد الآن، ومش بنعرض أسماء أو شهادات مش حقيقية. الصفحة دي هتتحدث أول ما يبقى فيه فريق فعلي، وكل محتوى المنصة دلوقتي مكتوب كمرجع تعليمي عام ومراجعته مسؤولية الإدارة.

## لو انت مدرب
ابعت من صفحة «اتصل بنا» بمؤهلاتك وشهاداتك، وهنراجع الطلب.`,
    bodyEn: `## Coaches page
The platform is open to certified coaches and dietitians joining as reviewed content authors.

## Current status, honestly
No coach or specialist is contracted yet, and we do not show invented names or credentials. This page updates when there is a real team; today all content is written as general educational reference and its review sits with the platform admin.

## If you are a coach
Send your qualifications and certifications from the Contact page and the request will be reviewed.`,
  },
];
