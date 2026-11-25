export default function Bot() {
  return (
    <main className="wrap page narrow">
      <h1>عامل جمع الفعاليات</h1>
      <p>
        يجمع عامل خدمات لغة الضاد بيانات الفعاليات العامة من المصادر التي يضيفها
        المشرفون. يحترم robots.txt، ولا يتجاوز الصفحات المحظورة، ويترك ثانيتين
        على الأقل بين طلبات المضيف، ويستخدم طلبات مشروطة عند توفر ETag أو
        Last-Modified. لا ينشر واردات المصادر غير الموثوقة قبل المراجعة.
      </p>
      <p lang="en" dir="ltr">
        The event crawler (user-agent DhadHubBot/1.0) reads public event feeds
        selected by administrators. It respects robots.txt, waits at least two
        seconds between requests to a host, uses HTTP timeouts and conditional
        requests, and processes one URL per source per cycle. Untrusted imports
        require human approval.
      </p>
      <p>[PLACEHOLDER: contact email]</p>
    </main>
  );
}
