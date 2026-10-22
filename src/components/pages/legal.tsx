import { context, type RouteProps } from "./shared";
export default async function View(props: RouteProps) {
  const { lang, path, p, d, section, u } = await context(props);

  return (
    <div className="wrap page narrow">
      <h1>{d[section as "about"]}</h1>
      {section === "about" ? (
        <>
          <p>{d.intro}</p>
          <p>{d.independent}</p>
          <p>
            {lang === "ar"
              ? "نبدأ بدليل منسّق وروابط خارجية، ثم التجارب المستضافة، ثم فتح الاستضافة بالدعوات. تخضع المشاركات لمراجعة بشرية قبل النشر."
              : "We begin with a curated directory and external links, followed by hosted demos and invitation-only hosting. Submissions are reviewed before publication."}
          </p>
        </>
      ) : (
        <>
          <div className="notice">
            مسودة — بانتظار اعتماد النص القانوني / Draft — pending legal text
          </div>
          <p>[PLACEHOLDER: company name / CR number / contact email]</p>
          <p>
            {lang === "ar"
              ? "يُستكمل هذا النص قبل الإطلاق العام. تحفظ المنصة بيانات الحساب والمشاركات ومفاتيح API المجزأة، وتستخدم جلسة دخول آمنة. يجب اعتماد سياسة الاحتفاظ والحذف وشروط المحتوى ومزوّدي المعالجة قبل الإطلاق."
              : "This text must be completed before public launch. The platform stores account data, submissions and hashed API keys and uses an authentication session. Retention, deletion, content terms and processing providers require approval before launch."}
          </p>
        </>
      )}
    </div>
  );
}
