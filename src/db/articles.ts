export const articles = [
  {
    slug: "مدخل-إلى-معالجة-اللغة-العربية",
    title: "مدخل إلى معالجة اللغة العربية: التحديات الخاصة",
    description:
      "من الحروف واللواصق إلى التقييم: خطوات عملية لبناء نظام عربي يمكن الوثوق به.",
    category: "أساسيات",
    body: `معالجة اللغة الطبيعية هي بناء أنظمة تتعامل مع النص والكلام: تبحث فيهما، وتصنفهما، وتستخرج المعلومات منهما أو تولد إجابات عنهما. وعند العمل بالعربية، لا يكفي تبديل لغة الواجهة. خصائص الكتابة والصرف وتنوع الاستعمال تؤثر في كل مرحلة، بدءًا من جمع البيانات وانتهاءً بتفسير نتيجة النموذج. البداية الصحيحة هي تحديد مهمة صغيرة واضحة ومقياس يمكن فحصه.

## الكتابة ليست تفصيلًا
قد يكتب المستخدم «إدارة» أو «ادارة»، ويضيف آخر التشكيل أو التطويل. هذه اختلافات يمكن أن تجعل محرك بحث حرفيًا يفوّت نتيجة مناسبة. لذلك نحتفظ بالنص الأصلي للعرض، وننشئ نسخة مطبّعة للفهرسة. يمكن إزالة علامات التشكيل والتطويل وتوحيد صور الألف، لكن تحويل التاء المربوطة إلى هاء قد يدمج كلمات مختلفة. قرار التطبيع يعتمد على المهمة، ولا ينبغي تطبيقه على النص القانوني أو القرآني المعروض للمستخدم.

الترميز الموحّد (يونيكود) جزء من المسألة أيضًا. قد تبدو سلسلتان متشابهتين وتختلفان في ترميز بعض المحارف. اختبر المسافات غير المرئية والأرقام وعلامات الترقيم، وراقب أثر التنظيف على أمثلة حقيقية. لا تحذف كل ما لا تتعرف عليه؛ فقد يكون رمزًا مهمًا في اسم منتج أو معادلة أو عنوان.

## الكلمة تحمل أكثر مما يبدو
تتصل حروف العطف والجر والضمائر بالكلمات. وقد تمثل «وبكتابهم» عدة وحدات لغوية داخل كلمة مكتوبة واحدة. ينعكس هذا على التقسيم إلى رموز وعلى البحث واستخراج الكيانات. بعض النماذج تستخدم وحدات دون الكلمة، وأدوات أخرى توفر تقسيمًا صرفيًا متخصصًا. لا توجد طريقة واحدة مثالية: استخدم طريقة التقسيم التي تدرب عليها النموذج، وافحص نتائجها قبل تغييرها.

غياب الحركات يضيف احتمالات للقراءة. وقد تحتاج معرفة نوع الكلمة أو حدود الكيان إلى سياق أوسع من الكلمات المجاورة. لهذا تختلف جودة نموذج مدرب على الأخبار عند استخدامه في رسائل الدعم أو سجلات طبية. المجال جزء من تعريف المهمة، وليس مجرد معلومة إضافية في وصف البيانات.

## العربية ليست مجموعة واحدة متجانسة
الفصحى واللهجات تتداخل في المحادثات، وقد تظهر كلمات إنجليزية وأسماء مكتوبة بحروف لاتينية في الجملة نفسها. لا تصف نموذجًا بأنه مناسب لكل العربية لأن اسمه يحتوي كلمة «عربي» بالإنجليزية. اقرأ بطاقة النموذج وابحث عن مصادر التدريب واللغات والمجالات المذكورة، ثم كوّن عينة تمثل جمهورك الفعلي. احرص على وجود أمثلة قصيرة وطويلة وأخطاء إملائية وتعبيرات محلية.

## التقييم قبل التوسّع
ابدأ بخط أساس بسيط: بحث بالكلمات أو مصنف صغير أو خدمة متاحة. قارن البديل الجديد على مجموعة اختبار لم تدخل التدريب. في استخراج الكيانات، افحص الدقة والاستدعاء وحدود الكيان معًا؛ وفي التلخيص، افحص صحة المعلومات لا تشابه الكلمات فقط. سجّل الأخطاء حسب النوع بدل الاكتفاء بمتوسط واحد يخفي الفروق بين المجالات.

اجعل الترخيص والخصوصية جزءًا من التجربة الأولى. لا ترسل نصوص المستخدمين الحساسة إلى مزود خارجي من دون سياسة واضحة. وثّق نسخة النموذج وإعداداته ومصدر البيانات وطريقة التقييم، ثم ابدأ بإطلاق محدود يستطيع المستخدم فيه تصحيح النتيجة. هذا المسار يعطيك معرفة عملية بما يصلح، ويجعل تحسين النظام لاحقًا قرارًا مبنيًا على أمثلة وأدلة.`,
  },
  {
    slug: "التشكيل-الآلي-كيف-يعمل",
    title: "التشكيل الآلي: كيف يعمل ولماذا هو صعب",
    description:
      "تمييز التشكيل المعجمي عن الإعراب، وفهم الأخطاء قبل الاعتماد على مخرجات النظام.",
    category: "التشكيل",
    body: `التشكيل الآلي هو اقتراح الحركات المناسبة لنص مكتوب غالبًا من دون حركات. يبدو الطلب بسيطًا لأن الإنسان يقرأ كثيرًا من النصوص العربية بسهولة، لكنه يستند إلى معرفة لغوية وسياق وخبرة بالمجال. الكلمة المكتوبة نفسها قد تقبل قراءات مختلفة، وقد يتغير آخرها بحسب موقعها في الجملة. لذلك ينبغي التعامل مع ناتج النظام بوصفه اقتراحًا يحتاج إلى تقييم، خصوصًا في التعليم والنشر.

## مستويان من القرار
تحدد الحركات داخل الكلمة بنيتها وقراءتها، بينما ترتبط حركة آخرها أحيانًا بوظيفتها النحوية. هذان المستويان يتداخلان لكنهما ليسا متطابقين. نظام جيد في قراءة جذع الكلمة قد يخطئ في الإعراب، كما قد ينجح في كلمات شائعة ويفشل في أسماء أشخاص أو مصطلحات حديثة. عند مقارنة الأنظمة، اسأل هل يشمل التقييم أواخر الكلمات، وكيف يعامل علامات الترقيم والأرقام.

قد يحتوي النص المدخل على تشكيل جزئي وضعه الكاتب لإزالة لبس. ينبغي أن تحدد الأداة هل تحافظ عليه أم تستبدله. حذف التشكيل الموجود قبل التنبؤ قد يزيل معلومة مقصودة، بينما تثبيته دائمًا قد يحتفظ بخطأ. الأفضل إتاحة سياسة واضحة، واختبار النصوص المشكلة جزئيًا ضمن مجموعة التقييم لا بعدها.

## من القواعد إلى التعلم
يمكن للأدوات استخدام معاجم وتحليل صرفي وقواعد لاختيار قراءات مرشحة، ويمكن للنماذج المتعلمة توقع الحركات من السياق. وبعض الأنظمة تجمع أكثر من مصدر للمعلومة. لا تخبرك تسمية التقنية وحدها أي نظام أفضل لنصك؛ البيانات التي تعلم منها وطول السياق وطريقة معالجة الكلمات غير المعروفة كلها عوامل مؤثرة.

النصوص القديمة والمقالات الحديثة ورسائل المحادثة تختلف في الأسلوب والمفردات. وإذا لم يتضمن التدريب نوعًا معينًا من النصوص، فقد تبدو النتيجة سليمة بصريًا وهي خاطئة في المعنى. افحص مواضع النفي والأسماء والأفعال متعددة القراءة، واجمع أمثلة يكون فيها السياق البعيد حاسمًا لفهم المقصود.

## كيف تقرأ نتيجة التقييم؟
من المقاييس المستخدمة نسبة أخطاء الحركات ونسبة الكلمات التي تتضمن خطأ. الأولى تعد قرارات أصغر، والثانية أشد لأن حركة خاطئة واحدة تكفي لعد الكلمة غير صحيحة. وقد تعرض دراسة نتيجة مع الإعراب ونتيجة بدونه. لا تقارن رقمين قبل التأكد من اتفاق مجموعة الاختبار وسياسة احتساب السكون والشدة والحركات النهائية.

ابنِ عينة مراجعة بشرية من نصوص الاستخدام الفعلي. احتفظ بالنص الأصلي وباقتراح الأداة وتصحيح المراجع وسبب التصحيح. قد يكون الخطأ صرفيًا أو نحويًا أو متعلقًا باسم علم أو تنسيق. هذه الفئات تساعدك على اختيار معالجة مناسبة، مثل قائمة أسماء للمجال أو استثناءات محدودة، بدل تغيير النموذج كله بلا دليل.

## استخدام مسؤول في المنتج
اعرض اقتراح التشكيل بطريقة تسمح بالمقارنة والنسخ والتصحيح، ولا تفرضه على المستخدم بوصفه القراءة الوحيدة. تجنب تعديل نصوص القرآن والحديث تلقائيًا اعتمادًا على نموذج عام؛ هذه النصوص تحتاج إلى مصادر مضبوطة ومراجعة متخصصة. كما أن شارة مراجعة أداة في دليل لا تعني تصديق كل مخرج تنتجه في المستقبل.

ابدأ بمقطع قصير، ثم اختبر فقرات أطول وحدود الجمل والنص المختلط. تأكد من أن ترتيب المحارف والنسخ والتصدير يحافظ على الحركات وأن الخط يدعمها جيدًا. نجاح التجربة لا يتوقف على صحة التنبؤ وحدها، بل يشمل قدرة القارئ والمراجع على فهم الاختلاف وتعديله بأمان.`,
  },
  {
    slug: "كيف-تختار-نموذجا-عربيا",
    title: "كيف تختار نموذجًا عربيًا من مستودعات النماذج المفتوحة",
    description:
      "قائمة عملية لفحص المهمة والترخيص والبيانات وتكلفة التشغيل قبل تنزيل الأوزان.",
    category: "النماذج",
    body: `وجود آلاف المستودعات يجعل العثور على نموذج سهلًا، لكن اختيار نموذج مناسب يحتاج إلى أسئلة أدق من ترتيب التنزيلات. ابدأ بوصف المهمة: هل تريد تصنيف المشاعر أم استخراج أسماء أم ترجمة أم توليد محادثة؟ نموذج تمثيل لغوي لا يتحول إلى مساعد حواري بمجرد وضع سؤال في مدخله، ونموذج محادثة كبير قد يكون اختيارًا مكلفًا لمهمة تصنيف محدودة.

## اقرأ البطاقة قبل الكود
بطاقة النموذج هي أول مكان تبحث فيه عن الاستخدام المقصود وبيانات التدريب والقيود وطريقة الاستدعاء. افحص معرّف المستودع كاملًا واسم الجهة، ولا تعتمد على عنوان مختصر متشابه مع مشروع آخر. ابحث عن أمثلة الإدخال والإخراج، ونسخة المكتبات المذكورة، وما إذا كان التشغيل يتطلب كودًا مخصصًا أو موافقة للوصول.

راجع تاريخ التحديث والملفات الفعلية، لكن لا تفترض أن الأحدث أفضل. التحديث قد يكون تعديلًا للتوثيق فقط. كذلك فإن التنزيلات والإعجابات إشارات اهتمام من المجتمع، وليست اختبار جودة على مهمتك. وقد تتأثر هذه الأعداد بأدوات آلية أو بتطبيقات كبيرة تستخدم نموذجًا واحدًا بكثافة.

## الترخيص شرط للاختيار
قد يختلف ترخيص الأوزان عن ترخيص الكود والبيانات. اقرأ النص الأصلي للترخيص وشروط الاستخدام الإضافية، خاصة إذا كان التطبيق تجاريًا أو يعيد توزيع الملفات. إذا كان الحقل غير محدد، لا تستنتج أن الاستخدام مباح بلا قيود. دوّن السؤال وارجع إلى صاحب المستودع أو الجهة القانونية المناسبة قبل البناء عليه.

النماذج المقيدة بالوصول تحتاج إلى حساب وموافقة، وقد لا تعمل مباشرة عبر أي مزود استدلال. صفحة المستودع لا تضمن توفر واجهة مستضافة ولا ثبات سعرها أو زمن استجابتها. افصل قرار اختيار الأوزان عن قرار اختيار جهة التشغيل، وحدد كيف ستتعامل مع انقطاع المزود أو تغيير واجهته.

## جرّب على بياناتك
أنشئ مجموعة صغيرة تمثل الفصحى واللهجات والمجال المستهدف وفق حاجتك. أضف حالات صعبة وأمثلة سلبية، وافصل مجموعة الاختبار عن الأمثلة المستخدمة في تعديل التعليمات. في الترجمة راجع المعنى والأسماء والأرقام؛ وفي التوليد افحص الادعاءات والمراجع؛ وفي التصنيف احسب النتائج لكل فئة بدل الاعتماد على الدقة الإجمالية فقط.

قارن المرشحين بخط أساس بسيط. قد يحقق نموذج أصغر مع تجهيز صحيح للنص قيمة عملية أعلى من نموذج أكبر يحتاج إلى عتاد لا يتوفر لديك. سجّل زمن الاستجابة واستهلاك الذاكرة وحدود طول المدخل وسياسة الاقتطاع. إذا كانت النصوص طويلة، افحص ما يحدث في نهايتها بدل افتراض أن النموذج قرأها كاملة.

## التشغيل وإعادة الإنتاج
احفظ نسخة محددة من النموذج والمجزئ وإعدادات التوليد. راجع الكود البعيد قبل السماح بتنفيذه، وافصل بيئة التجربة عن بيانات الإنتاج. لا تضع رموز الوصول في مستودع عام، ولا تسجل النصوص الحساسة في سجلات التشخيص. حدّد آلية لإبطال المفاتيح ومراقبة الاستخدام عندما تنتقل إلى خدمة مستضافة.

اكتب قرار الاختيار في فقرة قصيرة تتضمن المهمة والعينة والمقياس والترخيص والتكلفة والقيود. هذه المذكرة أهم من قائمة طويلة بأسماء النماذج لأنها تشرح لماذا يناسب المرشح سياقك الآن. وعندما تتغير البيانات أو يظهر بديل جديد، أعد الاختبار نفسه لتقارن على أساس ثابت، ثم حدّث القرار بدليل قابل للمراجعة.`,
  },
  {
    slug: "دليل-rtl-للمطورين",
    title: "دليل الواجهات من اليمين إلى اليسار للمطورين: واجهة عربية تتجاوز المحاذاة",
    description:
      "الاتجاه المنطقي والنص المختلط والنماذج والوصول: أساسيات تجربة عربية قابلة للاستخدام.",
    category: "التطوير",
    body: `الواجهة العربية الجيدة لا تنتج من محاذاة النص إلى اليمين فقط. الاتجاه يؤثر في ترتيب العناصر وحركة التنقل والأيقونات والنص المختلط، كما تؤثر جودة الخط ومسافات السطور في القراءة. ابدأ بإعلان اللغة والاتجاه على الحاوية المناسبة، ثم اختبر تدفقات حقيقية مثل التسجيل والبحث ونسخ رابط. هذه التفاصيل تظهر أخطاء لا تكشفها صورة ثابتة لصفحة هبوط جميلة.

## استخدم الاتجاه المنطقي
في أوراق الأنماط، فضّل الخصائص المنطقية مثل \`margin-inline-start\` و\`padding-inline-end\` بدل ربط المسافة باليمين واليسار. بذلك تتبع المسافات اتجاه اللغة من دون كتابة نسختين متعارضتين لكل مكوّن. وينطبق الأمر على مواضع العناصر وحدودها. استخدم \`start\` و\`end\` عندما يكون المقصود بداية القراءة ونهايتها، واحتفظ بالاتجاه الفيزيائي للأشياء التي لها موضع ثابت بطبيعتها.

ليس كل رمز بحاجة إلى انعكاس. سهم الانتقال إلى الخطوة التالية يتبع اتجاه التدفق غالبًا، بينما شعار العلامة التجارية أو رمز تشغيل الوسائط لا يُعكس لمجرد تبديل اللغة. اختبر معنى الرمز في سياقه. وفي مخططات الزمن والجداول، وضّح ترتيب القيم بدل الاعتماد على افتراض واحد لجميع المستخدمين.

## النص المختلط يحتاج إلى عزل
أسماء المستودعات وعناوين البريد وروابط المواقع تتضمن محارف لاتينية وأرقامًا وعلامات ترقيم. قد يعيد نظام العرض ثنائي الاتجاه ترتيب هذه العلامات بطريقة مربكة إذا أُدرجت مباشرة داخل جملة عربية. استخدم عنصر \`bdi\` أو اتجاهًا مستقلًا عند عرض قيمة مجهولة الاتجاه، واجعل مقاطع الكود والروابط التقنية باتجاه يسار إلى يمين عندما يلزم.

لا تصلح المشكلة بإضافة مسافات أو محارف خفية عشوائيًا إلى البيانات المخزنة. عالج العرض أولًا واحتفظ بالقيمة الأصلية للنسخ والبحث. جرّب عنوانًا عربيًا يحتوي اسم نموذج إنجليزيًا ورقم إصدار وأقواسًا، ثم انسخه إلى محرر نصوص للتأكد من أن المعلومة بقيت واضحة.

## الخط والنماذج
اختر خطًا عربيًا يدعم الحركات، ولا تضغط ارتفاع السطر حتى تتداخل علامات التشكيل. افحص الأوزان المختلفة على شاشة هاتف، ولا تفترض أن ضبط أحجام الخط الإنجليزي سيعطي النتيجة نفسها بالعربية. اختبر الكلمات الطويلة والروابط التي لا تحتوي مسافات، واستخدم التفافًا مناسبًا يحافظ على حدود البطاقة.

يجب أن يكون لكل حقل عنوان ظاهر لا يختفي بعد الكتابة. استخدم نوع الحقل المناسب للبريد والرابط، وبيّن الأخطاء قرب موضعها بلغة واضحة. لا تجعل اللون وحده علامة النجاح أو الفشل، ولا تستبدل جميع العناوين برموز. راجع تنقل لوحة المفاتيح ووضوح مؤشر التركيز وإمكانية قراءة النتائج بقارئ الشاشة.

## التحقق على شاشة صغيرة
ابدأ باختبار عرض قريب من عرض هاتف حقيقي، ثم كبّر النص وتأكد من أن القوائم والنوافذ والأزرار تبقى قابلة للوصول. القوائم الطويلة تحتاج إلى التفاف أو واجهة هاتف مناسبة، والجداول قد تحتاج إلى تمرير داخل حاويتها بدل دفع الصفحة كلها إلى الخارج. تحقق من أن زر تبديل اللغة يحافظ على المسار الذي كان المستخدم يقرأه.

أضف مراجعة الاتجاه من اليمين إلى اليسار إلى دورة التطوير نفسها: أمثلة مختلطة الاتجاه، ونصوص طويلة، وحالات فارغة وأخطاء تحميل. اختبر النسختين العربية والإنجليزية بعد تعديل المكوّن المشترك. الهدف أن تعمل الواجهة بسلاسة في الاتجاهين وأن يستطيع المستخدم إنجاز المهمة، لا أن تبدو العناصر معكوسة بشكل متناسق في لقطة واحدة.`,
  },
];
articles.push({
  slug: "اللهجات-العربية-في-تطبيقات-اللغة",
  title: "اللهجات العربية: ابدأ من لغة جمهورك",
  description:
    "كيف تختار عينة اختبار تمثل الفصحى واللهجات وتنوع الكتابة في تطبيقك.",
  category: "اللهجات",
  body: `تختلف لغة المحادثات عن لغة الأخبار والكتب. وقد يكتب المستخدم بالفصحى أو بلهجته، أو يمزج بينهما في رسالة واحدة. لذلك يبدأ بناء تطبيق لغوي مناسب بفهم النصوص التي سيستقبلها فعلًا، بدل الاعتماد على اسم النموذج وحده.

## اجمع أمثلة تمثل الاستخدام
اختر نصوصًا تمثل مهمة التطبيق ومجاله، واحصل على الإذن اللازم لاستخدامها. لا تجمع بيانات شخصية لا تحتاجها. ضمّن الرسائل القصيرة والطويلة، والاختصارات والأخطاء الإملائية، والنصوص التي تتداخل فيها العربية والإنجليزية.

## اختبر المعنى في السياق
قد تحمل العبارة معنى مختلفًا باختلاف السياق واللهجة. اطلب من مراجعين يعرفون لغة الجمهور تحديد النتيجة المتوقعة، وسجّل الحالات التي يختلفون عليها. يساعد هذا الاختلاف على توضيح حدود المهمة بدل إخفائها في متوسط رقمي.

## قارن على عينة ثابتة
احتفظ بمجموعة اختبار منفصلة، وقارن النتائج حسب نوع النص واللهجة عندما تتوفر معلومات موثوقة. راجع أخطاء الأسماء والنفي والسخرية والتعبيرات المحلية. لا تفترض أن جودة النموذج على الفصحى تنطبق على كل لهجة.

## حسّن بالتدريج
وثّق نسخة النموذج وطريقة التطبيع ومصادر البيانات. أتح للمستخدم تصحيح النتيجة، ثم راجع أمثلة الأخطاء قبل تغيير الإعدادات. حافظ على النص الأصلي للعرض، واجعل أي تطبيع خطوة قابلة للمراجعة.`,
});

export const translations = [
  {
    index: 2,
    slug: "choosing-an-arabic-model",
    title: "Choosing an Arabic model from open model repositories",
    description:
      "Check the task, license, training data and runtime requirements before downloading weights.",
    body: `Open model repositories make models discoverable, but popularity is not evidence that a model suits your application. Define the task first: sentiment classification, named entities, translation and conversation require different capabilities. A masked language model is not automatically a conversational assistant.

## Read the model card
Check the full repository identifier, publisher, intended use, training sources, supported languages and limitations. Look for input and output examples and the expected tokenizer. A recent update may change documentation rather than model weights. Downloads and likes measure interest, not accuracy on your task.

## Check access and licensing
Weights, code and training data may have different licenses. Read the original terms and any additional restrictions. Missing license metadata is not permission to redistribute. Access-controlled models may require approval; a repository page does not guarantee an available hosted inference service.

## Evaluate representative data
Build a small evaluation set covering the dialects and domain you serve. Keep it separate from prompt development. Check names, numbers and meaning in translation, factual claims in generation, and per-class errors in classification. Compare against a simple baseline and record latency, memory use and truncation behavior.

## Keep the experiment reproducible
Pin the model revision, tokenizer and settings. Review remote code before executing it and isolate experiments from production data. Store access tokens outside source control. Record the task, evaluation sample, metric, license and runtime cost in a short decision note; rerun the same evaluation when considering a replacement.`,
  },
  {
    index: 0,
    slug: "a-practical-start-with-arabic-nlp",
    title: "A practical start with Arabic NLP",
    description:
      "Writing, morphology, dialects and evaluation: a practical route from prototype to a useful Arabic system.",
    body: `Arabic natural language processing starts with a concrete task, not a model name. Decide whether the application needs search, classification, extraction, translation or generation. Then define what a useful result looks like and collect a small evaluation set from the intended domain.

## Preserve the original text
Arabic writing contains variation in alef forms, diacritics and elongation. A search index can keep a normalized copy while preserving the source for display. Removing diacritics may improve recall, but aggressive normalization can merge different words. Treat normalization as a task-specific choice. Do not overwrite quoted, legal or religious source text.

Unicode matters too. Test invisible spaces, punctuation and mixed numerals. A cleanup rule that looks harmless on a few sentences can remove meaningful product names or symbols. Keep examples for every transformation so that later changes can be checked.

## Understand the unit of analysis
Arabic conjunctions, prepositions and pronouns can attach to a written word. Tokenization affects retrieval and entity extraction. Some models use subword units; specialist tools may expose morphological segmentation. Use the tokenizer expected by the model and inspect its behavior before replacing it.

Unvocalized writing allows multiple readings. Resolving them can require sentence context or domain knowledge. A model trained on news may perform differently on customer support messages. Domain is therefore part of the task definition, rather than a minor note about the dataset.

## Evaluate the audience you serve
Modern Standard Arabic and dialects appear together, sometimes alongside English or Latin-script names. A model called Arabic is not automatically suitable for every variety. Read the model card and evaluate representative examples, including spelling mistakes, short messages and local expressions.

Start with a simple baseline. Keep the test set separate from training and prompt development. For entities, check both boundaries and labels. For summaries, check factual consistency rather than word overlap alone. Group errors by cause so that a strong average does not hide a failure for one audience.

## Build a repeatable process
Document the model revision, tokenizer, settings, data source and evaluation method. A larger model is useful only if its improvement matters under the application’s cost and latency constraints. Reuse the same evaluation set when comparing later alternatives.

License and privacy checks belong in the first experiment. Do not send sensitive user text to an external provider without a clear policy. Launch a limited version with a correction path and review actual failures. Evidence from real use is more useful than broad claims about language understanding.`,
  },
  {
    index: 3,
    slug: "rtl-for-developers",
    title: "RTL for developers: beyond right alignment",
    description:
      "Logical layout, mixed text and accessible forms for an Arabic interface that works.",
    body: `A usable Arabic interface needs more than right-aligned text. Direction changes reading flow, navigation, mixed-script rendering and the meaning of some icons. Set the language and direction on the appropriate container, then test real tasks such as registration, search and copying a link.

## Prefer logical layout
Use logical CSS properties such as margin-inline-start and padding-inline-end when spacing follows reading order. This allows a shared component to adapt to both languages. Keep physical directions only when the position is inherently fixed.

Not every icon should flip. A next-step arrow may follow navigation direction, while a brand mark or media control should preserve its meaning. Review icons in context. Explain ordering in timelines and charts rather than assuming one universal convention.

## Isolate mixed text
Repository names, email addresses and URLs mix Latin letters, numbers and punctuation. The Unicode bidirectional algorithm can place punctuation unexpectedly when these values sit inside Arabic sentences. Use bdi or a separate direction boundary for values with unknown direction. Code samples usually need a left-to-right container.

Do not patch display problems by inserting arbitrary invisible characters into stored data. Preserve the original value for copying and searching. Test an Arabic title containing an English model name, a version number and parentheses. Copy it into a plain-text editor and check the result.

## Typography and forms
Choose an Arabic font with suitable diacritic support and leave enough line height for marks. Test different weights on a phone. English font metrics are not a reliable template for Arabic readability. Long links should wrap within cards rather than expanding the whole viewport.

Every input needs a persistent label. Use appropriate email and URL input types, place useful error messages near the field and avoid conveying status by color alone. Keyboard focus must remain visible. Check form order and result announcements with assistive technology.

## Test the complete flow
Use a narrow viewport, increase text size and inspect menus, dialogs and buttons. Large tables may need scrolling inside their own container. A language switch should preserve the current route when the corresponding page exists.

Include empty results, provider failures and long content in regular review. Changes to shared components should be checked in both directions. The goal is a clear route through the user’s task, not a mirrored screenshot. A good RTL implementation lets readers focus on content instead of spending effort interpreting the interface.`,
  },
];

translations.push({
  index: 1,
  slug: "understanding-arabic-diacritization",
  title: "Arabic diacritization: reading beyond the letters",
  description: "Evaluate lexical vowels and grammatical endings in context.",
  body: `Arabic diacritization proposes vowel marks for text that is usually written without them. A written word can have several readings, and its final vowel may depend on its grammatical role.

## Separate the decisions
Vowels within a word and grammatical endings are related but distinct. Ask whether an evaluation includes final vowels and how it treats punctuation, numbers and existing marks.

## Evaluate your own domain
News, historical texts and chat messages use different vocabulary. Review names and ambiguous verbs in context. Keep the original text alongside the proposed output and a human correction.

## Document the limits
Compare systems using the same test set and scoring policy. Treat output as a suggestion that needs review, especially in teaching and publishing. Record the model version and preprocessing settings.`,
});
translations.push({
  index: 4,
  slug: "arabic-dialects-in-language-applications",
  title: "Arabic dialects: start with your audience",
  description:
    "Build a test sample that reflects dialects, formal Arabic and writing variation.",
  body: `Conversation differs from news and books. People may use formal Arabic, a dialect or both in one message. Start with the text your application will actually receive.

## Collect representative examples
Use examples that represent the task and domain, with permission to use them. Avoid unnecessary personal information. Include short and long messages, spelling variation and mixed Arabic and English.

## Review meaning in context
A phrase can change meaning with its context and dialect. Ask reviewers familiar with the audience to identify expected results. Record disagreements to clarify the task's limits.

## Compare on a fixed sample
Keep a separate test set. Review names, negation, irony and local expressions. Quality on formal Arabic does not establish quality on every dialect.

## Improve incrementally
Document the model version, normalization and data sources. Let users correct results and review error examples before changing settings. Preserve original text for display.`,
});
