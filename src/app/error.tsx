"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="wrap page">
      <h1>تعذر إكمال الطلب / Request failed</h1>
      <p>تحقق من المدخلات وحاول مجددًا. / Check your input and try again.</p>
      <button onClick={reset}>إعادة المحاولة / Try again</button>
    </div>
  );
}
