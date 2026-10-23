import { confirmOAuthLink } from "@/app/actions";
import { Field } from "@/components/pages/shared";
export const dynamic = "force-dynamic";
export default async function LinkPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { lang } = await params;
  const en = lang === "en";
  const { error } = await searchParams;
  return (
    <div className="wrap page narrow">
      <h1>{en ? "Confirm your account" : "تأكيد حسابك"}</h1>
      <form className="panel stack" action={confirmOAuthLink}>
        <input type="hidden" name="lang" value={en ? "en" : "ar"} />
        <p>
          {en
            ? "An account with this email already exists. Enter its password to connect your sign-in. This request expires in 10 minutes."
            : "يوجد حساب بهذا البريد الإلكتروني. أدخل كلمة مرور الحساب لربط تسجيل الدخول. تنتهي صلاحية الطلب خلال ١٠ دقائق."}
        </p>
        {error && (
          <p role="alert">
            {en
              ? "Unable to confirm. Check your password or start sign-in again."
              : "تعذّر التأكيد. تحقّق من كلمة المرور أو ابدأ تسجيل الدخول مجددًا."}
          </p>
        )}
        <Field
          name="password"
          type="password"
          required
          label={en ? "Password" : "كلمة المرور"}
        />
        <button>{en ? "Confirm and continue" : "تأكيد ومتابعة"}</button>
      </form>
    </div>
  );
}
