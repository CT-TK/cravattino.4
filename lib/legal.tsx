import type { ReactNode } from "react";
import type { Locale, Settings } from "./types";

export const legalDocs = ["privacy", "terms", "cookies", "returns", "delivery"] as const;
export type LegalDoc = (typeof legalDocs)[number];

function Missing({ label }: { label: string }) {
  return <span className="missing">[{label}]</span>;
}

function biz(s: Settings, locale: Locale) {
  const b = s.business;
  const ar = locale === "ar";
  const m = (en: string, a: string) => <Missing label={ar ? a : en} />;
  return {
    name: b.legal_name || m("legal business name missing", "الاسم القانوني ناقص"),
    trade: b.trade_name || "Cravattino",
    cr: b.cr_number || m("commercial register number missing", "رقم السجل التجاري ناقص"),
    address: (ar ? b.address_ar || b.address_en : b.address_en) || m("business address missing", "عنوان الشركة ناقص"),
    email: b.email ? <a href={`mailto:${b.email}`}>{b.email}</a> : m("email missing", "البريد الإلكتروني ناقص"),
    phone: b.phone || s.whatsapp || m("phone missing", "رقم الهاتف ناقص"),
    whatsapp: s.whatsapp || m("WhatsApp number missing", "رقم واتساب ناقص")
  };
}

export function hasMissingBusiness(s: Settings) {
  const b = s.business;
  return !b.legal_name || !b.cr_number || !b.address_en || !b.email || !(b.phone || s.whatsapp);
}

function Identity({ s, locale }: { s: Settings; locale: Locale }) {
  const x = biz(s, locale);
  return locale === "ar" ? (
    <ul>
      <li>الاسم القانوني: {x.name}</li>
      <li>الاسم التجاري: {x.trade}</li>
      <li>رقم السجل التجاري: {x.cr}</li>
      <li>العنوان: {x.address}</li>
      <li>البريد الإلكتروني: {x.email}</li>
      <li>الهاتف / واتساب: <span dir="ltr">{x.phone}</span></li>
    </ul>
  ) : (
    <ul>
      <li>Legal name: {x.name}</li>
      <li>Trading name: {x.trade}</li>
      <li>Commercial register number: {x.cr}</li>
      <li>Address: {x.address}</li>
      <li>Email: {x.email}</li>
      <li>Phone / WhatsApp: {x.phone}</li>
    </ul>
  );
}

const en: Record<LegalDoc, (s: Settings) => ReactNode> = {
  privacy: (s) => (
    <>
      <p>This policy explains what personal data Cravattino collects through this website, why, who we share it with and how you can control it. It is written to comply with Lebanese Law No. 81 of 10 October 2018 on Electronic Transactions and Personal Data.</p>
      <h2>Who is responsible for your data</h2>
      <Identity s={s} locale="en" />
      <h2>What we collect and why</h2>
      <ul>
        <li><strong>Quotation requests</strong> (uniforms, weddings, corporate gifts): your name, phone number, city or area, and optionally your company name and email, plus the details of what you need and any logo file you upload. We use these only to prepare your quotation, contact you about it and, if you order, to produce and deliver it.</li>
        <li><strong>WhatsApp new-arrivals list</strong>: your WhatsApp number, optionally your name, and the date you agreed. We use these only to send you messages about new products.</li>
        <li><strong>Orders on WhatsApp</strong>: when you tap "Order on WhatsApp", the conversation happens in WhatsApp, not on this website. WhatsApp is run by Meta under its own privacy policy.</li>
        <li><strong>Technical data</strong>: our hosting provider records your IP address and basic request details to keep the site secure and to block abuse such as repeated form spam.</li>
      </ul>
      <p>We do not ask for payment card details, identity documents or any sensitive personal data on this website. We do not use your data for automated decisions or profiling, and we do not sell it.</p>
      <h2>Legal basis</h2>
      <p>We process quotation data because you ask us to prepare a quotation and you agree to it when you send the form. We send WhatsApp messages only to people who sign up and tick the consent box. You can withdraw consent at any time.</p>
      <h2>Who receives your data</h2>
      <ul>
        <li>Our own team, to answer your request.</li>
        <li>Telegram, which we use to receive quotation requests instantly on our phones.</li>
        <li>Our website hosting, database and file-storage providers, which store the data on our behalf.</li>
        <li>Meta (WhatsApp), when you contact us or we message you on WhatsApp.</li>
        <li>Delivery companies, if you order and we need to deliver to you.</li>
      </ul>
      <p>Some of these providers store data on servers outside Lebanon. We only use providers that protect data with encryption and access controls.</p>
      <h2>How long we keep it</h2>
      <ul>
        <li>Quotation requests and uploaded logos: up to 24 months after our last contact with you, then we delete them. If you place an order, we keep the records the law requires for accounting.</li>
        <li>WhatsApp list: until you stop the messages.</li>
        <li>Security logs: kept by our hosting provider for the limited period set by that provider.</li>
      </ul>
      <h2>Your rights</h2>
      <p>You can ask us to show you the data we hold about you, correct it, delete it, or stop using it for marketing. To stop WhatsApp messages, reply STOP to any of our messages or use the <a href="/en/newsletter/stop">stop messages page</a>. For anything else, contact us using the details above. We answer within 30 days.</p>
      <h2>Security</h2>
      <p>The website uses encrypted connections (HTTPS). Logo files are stored privately and are only visible to our team. Access to our admin area is protected by a password and limited sessions.</p>
      <h2>Children</h2>
      <p>This website is not intended for people under 18, and we do not knowingly collect their data.</p>
      <h2>Changes</h2>
      <p>If we change this policy we will update the date at the top of this page.</p>
    </>
  ),
  terms: (s) => (
    <>
      <p>These terms apply when you use this website or order from Cravattino. By using the website you accept them.</p>
      <h2>Who we are</h2>
      <Identity s={s} locale="en" />
      <h2>Products and prices</h2>
      <p>Prices are shown in US dollars. We try to show colours accurately, but screens differ, so the real colour can look slightly different. Product drawings and photos are for illustration. If a price on the website is clearly wrong, we will tell you before confirming your order and you can cancel.</p>
      <h2>How orders work</h2>
      <p>Tapping "Order on WhatsApp" sends us a message; it is not yet an order. Your order is confirmed only when we reply on WhatsApp confirming the item, size, price, delivery fee and payment method, and you agree.</p>
      <h2>Quotations</h2>
      <p>Uniform, wedding and corporate gift requests are requests for a quotation, not orders. A quotation becomes binding only when you approve it in writing (WhatsApp or email) and any agreed deposit is paid. Previews made with the uniform builder are approximate.</p>
      <h2>Your logo and designs</h2>
      <p>When you upload a logo or design, you confirm that you own it or have permission to use it, and you allow us to use it only to prepare your quotation and produce your order. We may refuse designs that infringe someone else's rights or are unlawful.</p>
      <h2>Delivery</h2>
      <p>We deliver everywhere in Lebanon. See the <a href="/en/legal/delivery">delivery page</a>.</p>
      <h2>Returns</h2>
      <p>See the <a href="/en/legal/returns">returns and exchanges policy</a>. Nothing in these terms limits your rights under Lebanese Consumer Protection Law No. 659/2005.</p>
      <h2>Website content</h2>
      <p>The Cravattino name, logo, text and images on this website belong to Cravattino or are used with permission. You may not copy them for commercial use without our written permission.</p>
      <h2>Using the website</h2>
      <p>Do not misuse the website, for example by sending spam, uploading harmful files, or trying to access the admin area.</p>
      <h2>Liability</h2>
      <p>We are responsible for the products we sell as required by Lebanese law. We are not responsible for losses caused by events outside our reasonable control, such as delivery interruptions.</p>
      <h2>Law and disputes</h2>
      <p>These terms are governed by Lebanese law. We will try to solve any problem with you directly first. If we cannot, the competent Lebanese courts will decide.</p>
    </>
  ),
  cookies: () => (
    <>
      <p>Cookies are small files a website stores in your browser. This page lists every cookie this website uses.</p>
      <h2>Essential cookies</h2>
      <p>These are needed for the website to work and do not track you. They are always on.</p>
      <table className="table">
        <thead><tr><th scope="col">Name</th><th scope="col">Purpose</th><th scope="col">Duration</th></tr></thead>
        <tbody>
          <tr><th scope="row">cv_lang</th><td>Remembers whether you chose English or Arabic.</td><td>1 year</td></tr>
          <tr><th scope="row">cv_consent</th><td>Remembers your cookie choice.</td><td>6 months</td></tr>
          <tr><th scope="row">cv_admin</th><td>Keeps our staff signed in to the admin area. Not set for visitors.</td><td>8 hours</td></tr>
        </tbody>
      </table>
      <p>We also use your browser's session storage to remember if you closed the announcement bar. It is deleted when you close the tab.</p>
      <h2>Optional analytics</h2>
      <p>We do not currently use analytics. If we add a privacy-friendly analytics tool in future, it will only run after you choose "Allow analytics", and we will list it here.</p>
      <h2>No advertising cookies or embedded content</h2>
      <p>We do not use advertising or social media tracking cookies, and we do not embed videos, maps or social feeds from other companies. Our fonts are stored on our own server.</p>
      <h2>Change your choice</h2>
      <p>Use the "Cookie settings" link at the bottom of every page, or delete cookies in your browser settings.</p>
    </>
  ),
  returns: (s) => (
    <>
      <p>We want you to be happy with your order. This policy explains how returns, exchanges and refunds work.</p>
      <h2>Changing your mind</h2>
      <p>Under Article 55 of Lebanese Consumer Protection Law No. 659/2005, when you buy from us at a distance (for example on WhatsApp or through this website), you can change your mind within 10 days of receiving your order. The item must be unused, with its labels and original packaging.</p>
      <h2>Items we cannot take back</h2>
      <ul>
        <li>Items made or personalised for you, such as uniforms with your logo or products made to your measurements, unless they are faulty or not what we agreed.</li>
        <li>Items that have been worn, washed or altered.</li>
      </ul>
      <h2>Faulty or wrong items</h2>
      <p>If an item is faulty or not what you ordered, tell us within 10 days of delivery. We will replace it or refund you, and we pay the delivery costs.</p>
      <h2>How to return or exchange</h2>
      <ol>
        <li>Message us on WhatsApp ({biz(s, "en").whatsapp}) with your name and what you want to return.</li>
        <li>We agree a pick-up or drop-off with you.</li>
        <li>We check the item when we receive it.</li>
      </ol>
      <h2>Refunds</h2>
      <p>We refund using the same method you paid with, within 7 days of receiving the item back. If you changed your mind, the return delivery fee is paid by you; the original delivery fee is not refunded.</p>
    </>
  ),
  delivery: (s) => (
    <>
      <p>{s.delivery_en}</p>
      <h2>Where we deliver</h2>
      <p>Everywhere in Lebanon.</p>
      <h2>Fees and timing</h2>
      <p>The delivery fee and expected delivery date depend on your area and the order. We confirm both with you on WhatsApp before we send anything. Made-to-order items such as uniforms have their own production time, which we include in your quotation.</p>
      <h2>When your order arrives</h2>
      <p>Please check your order when you receive it. If something is missing, faulty or wrong, contact us within 10 days. See the <a href="/en/legal/returns">returns policy</a>.</p>
    </>
  )
};

const ar: Record<LegalDoc, (s: Settings) => ReactNode> = {
  privacy: (s) => (
    <>
      <p>تشرح هذه السياسة ما هي البيانات الشخصية التي تجمعها كرافاتينو عبر هذا الموقع، ولماذا، ومع من نشاركها، وكيف يمكنك التحكم بها. وهي مكتوبة للالتزام بالقانون اللبناني رقم 81 تاريخ 10 تشرين الأول 2018 المتعلق بالمعاملات الإلكترونية والبيانات ذات الطابع الشخصي.</p>
      <h2>المسؤول عن بياناتك</h2>
      <Identity s={s} locale="ar" />
      <h2>ما الذي نجمعه ولماذا</h2>
      <ul>
        <li><strong>طلبات عروض الأسعار</strong> (الأزياء الموحدة، الأعراس، هدايا الشركات): اسمك ورقم هاتفك ومدينتك أو منطقتك، واختيارياً اسم شركتك وبريدك الإلكتروني، بالإضافة إلى تفاصيل ما تحتاجه وأي ملف شعار ترفعه. نستخدمها فقط لإعداد عرض السعر والتواصل معك بشأنه، وفي حال الطلب، لإنتاجه وتوصيله.</li>
        <li><strong>قائمة الجديد على واتساب</strong>: رقم واتساب الخاص بك، واختيارياً اسمك، وتاريخ موافقتك. نستخدمها فقط لإرسال رسائل عن المنتجات الجديدة.</li>
        <li><strong>الطلبات عبر واتساب</strong>: عند الضغط على «اطلب عبر واتساب» تجري المحادثة في واتساب وليس على هذا الموقع. تدير شركة Meta تطبيق واتساب وفق سياسة الخصوصية الخاصة بها.</li>
        <li><strong>البيانات التقنية</strong>: يسجّل مزوّد الاستضافة عنوان IP وتفاصيل الطلب الأساسية للحفاظ على أمان الموقع ومنع إساءة الاستخدام مثل الرسائل المزعجة المتكررة.</li>
      </ul>
      <p>لا نطلب على هذا الموقع بيانات بطاقات الدفع أو وثائق الهوية أو أي بيانات شخصية حساسة. لا نستخدم بياناتك لاتخاذ قرارات آلية أو لبناء ملفات تعريف، ولا نبيعها.</p>
      <h2>الأساس القانوني</h2>
      <p>نعالج بيانات طلب عرض السعر لأنك تطلب منا إعداده وتوافق على ذلك عند إرسال النموذج. لا نرسل رسائل واتساب إلا لمن يشترك ويضع علامة الموافقة. يمكنك سحب موافقتك في أي وقت.</p>
      <h2>من يتلقى بياناتك</h2>
      <ul>
        <li>فريقنا، للرد على طلبك.</li>
        <li>تطبيق تيليغرام، الذي نستخدمه لتلقي طلبات عروض الأسعار فوراً على هواتفنا.</li>
        <li>مزوّدو استضافة الموقع وقاعدة البيانات وتخزين الملفات، الذين يحفظون البيانات نيابةً عنا.</li>
        <li>شركة Meta (واتساب)، عندما تتواصل معنا أو نراسلك عبر واتساب.</li>
        <li>شركات التوصيل، إذا طلبت وكان علينا التوصيل إليك.</li>
      </ul>
      <p>يخزّن بعض هؤلاء المزوّدين البيانات على خوادم خارج لبنان. لا نستخدم إلا مزوّدين يحمون البيانات بالتشفير وضوابط الوصول.</p>
      <h2>مدة الاحتفاظ</h2>
      <ul>
        <li>طلبات عروض الأسعار والشعارات المرفوعة: حتى 24 شهراً بعد آخر تواصل معك، ثم نحذفها. إذا طلبت منتجاً، نحتفظ بالسجلات التي يفرضها القانون لأغراض المحاسبة.</li>
        <li>قائمة واتساب: حتى توقف الرسائل.</li>
        <li>سجلات الأمان: يحتفظ بها مزوّد الاستضافة للفترة المحدودة التي يحددها هذا المزوّد.</li>
      </ul>
      <h2>حقوقك</h2>
      <p>يمكنك أن تطلب منا الاطلاع على البيانات التي نحتفظ بها عنك أو تصحيحها أو حذفها أو التوقف عن استخدامها للتسويق. لإيقاف رسائل واتساب، أرسل STOP ردّاً على أي رسالة منا أو استخدم <a href="/ar/newsletter/stop">صفحة إيقاف الرسائل</a>. ولأي طلب آخر، تواصل معنا عبر المعلومات أعلاه. نرد خلال 30 يوماً.</p>
      <h2>الأمان</h2>
      <p>يستخدم الموقع اتصالاً مشفّراً (HTTPS). تُحفظ ملفات الشعارات بشكل خاص ولا يراها إلا فريقنا. الدخول إلى لوحة الإدارة محمي بكلمة مرور وجلسات محدودة المدة.</p>
      <h2>القاصرون</h2>
      <p>هذا الموقع غير موجّه لمن هم دون 18 سنة، ولا نجمع بياناتهم عن قصد.</p>
      <h2>التعديلات</h2>
      <p>إذا عدّلنا هذه السياسة سنحدّث التاريخ في أعلى هذه الصفحة.</p>
    </>
  ),
  terms: (s) => (
    <>
      <p>تنطبق هذه الشروط عند استخدامك هذا الموقع أو الطلب من كرافاتينو. باستخدامك الموقع فإنك توافق عليها.</p>
      <h2>من نحن</h2>
      <Identity s={s} locale="ar" />
      <h2>المنتجات والأسعار</h2>
      <p>الأسعار معروضة بالدولار الأميركي. نحاول عرض الألوان بدقة، لكن الشاشات تختلف وقد يبدو اللون الحقيقي مختلفاً قليلاً. الرسوم والصور للتوضيح. إذا كان السعر على الموقع خاطئاً بشكل واضح، سنبلغك قبل تأكيد طلبك ويمكنك الإلغاء.</p>
      <h2>كيف تتم الطلبات</h2>
      <p>الضغط على «اطلب عبر واتساب» يرسل لنا رسالة، وليس طلباً بعد. يتأكد طلبك فقط عندما نرد عبر واتساب مؤكدين القطعة والمقاس والسعر وكلفة التوصيل وطريقة الدفع، وتوافق أنت على ذلك.</p>
      <h2>عروض الأسعار</h2>
      <p>طلبات الأزياء الموحدة والأعراس وهدايا الشركات هي طلبات عرض سعر وليست طلبات شراء. يصبح عرض السعر ملزماً فقط عندما توافق عليه خطياً (واتساب أو بريد إلكتروني) وتدفع أي دفعة مسبقة متفق عليها. المعاينات في أداة تصميم الزي الموحد تقريبية.</p>
      <h2>شعارك وتصاميمك</h2>
      <p>عند رفع شعار أو تصميم، تؤكد أنك تملكه أو لديك إذن باستخدامه، وتسمح لنا باستخدامه فقط لإعداد عرض السعر وإنتاج طلبك. يحق لنا رفض التصاميم التي تنتهك حقوق الغير أو المخالفة للقانون.</p>
      <h2>التوصيل</h2>
      <p>نوصل إلى كل المناطق في لبنان. راجع <a href="/ar/legal/delivery">صفحة التوصيل</a>.</p>
      <h2>الإرجاع</h2>
      <p>راجع <a href="/ar/legal/returns">سياسة الإرجاع والاستبدال</a>. لا شيء في هذه الشروط يحدّ من حقوقك بموجب قانون حماية المستهلك اللبناني رقم 659/2005.</p>
      <h2>محتوى الموقع</h2>
      <p>اسم كرافاتينو وشعارها والنصوص والصور على هذا الموقع ملك لكرافاتينو أو مستخدمة بإذن. لا يجوز نسخها لاستخدام تجاري دون إذن خطي منا.</p>
      <h2>استخدام الموقع</h2>
      <p>لا تسئ استخدام الموقع، مثل إرسال رسائل مزعجة أو رفع ملفات ضارة أو محاولة الدخول إلى لوحة الإدارة.</p>
      <h2>المسؤولية</h2>
      <p>نحن مسؤولون عن المنتجات التي نبيعها وفق ما يفرضه القانون اللبناني. لسنا مسؤولين عن خسائر ناتجة عن ظروف خارجة عن سيطرتنا المعقولة، مثل تعطّل التوصيل.</p>
      <h2>القانون والنزاعات</h2>
      <p>تخضع هذه الشروط للقانون اللبناني. سنحاول حل أي مشكلة معك مباشرة أولاً. وإن تعذّر ذلك، تختص المحاكم اللبنانية المختصة بالنظر فيها.</p>
    </>
  ),
  cookies: () => (
    <>
      <p>ملفات تعريف الارتباط ملفات صغيرة يحفظها الموقع في متصفحك. تذكر هذه الصفحة كل ملف يستخدمه هذا الموقع.</p>
      <h2>ملفات ضرورية</h2>
      <p>هذه الملفات ضرورية لعمل الموقع ولا تتعقبك. هي مفعّلة دائماً.</p>
      <table className="table">
        <thead><tr><th scope="col">الاسم</th><th scope="col">الغرض</th><th scope="col">المدة</th></tr></thead>
        <tbody>
          <tr><th scope="row" dir="ltr">cv_lang</th><td>تتذكر إن اخترت العربية أو الإنكليزية.</td><td>سنة</td></tr>
          <tr><th scope="row" dir="ltr">cv_consent</th><td>تتذكر اختيارك بشأن ملفات تعريف الارتباط.</td><td>6 أشهر</td></tr>
          <tr><th scope="row" dir="ltr">cv_admin</th><td>تُبقي فريقنا مسجّل الدخول إلى لوحة الإدارة. لا تُستخدم للزوار.</td><td>8 ساعات</td></tr>
        </tbody>
      </table>
      <p>نستخدم أيضاً تخزين الجلسة في متصفحك لتذكّر ما إذا أغلقت شريط الإعلان. يُحذف عند إغلاق الصفحة.</p>
      <h2>التحليلات الاختيارية</h2>
      <p>لا نستخدم حالياً أي أداة تحليلات. إذا أضفنا لاحقاً أداة تحترم الخصوصية، فلن تعمل إلا بعد اختيارك «السماح بالتحليلات»، وسنذكرها هنا.</p>
      <h2>لا ملفات إعلانية ولا محتوى مضمّن</h2>
      <p>لا نستخدم ملفات تعريف ارتباط للإعلانات أو لتتبع وسائل التواصل الاجتماعي، ولا نضمّن فيديوهات أو خرائط أو منشورات من شركات أخرى. الخطوط محفوظة على خادمنا.</p>
      <h2>تغيير اختيارك</h2>
      <p>استخدم رابط «إعدادات ملفات تعريف الارتباط» أسفل كل صفحة، أو احذف الملفات من إعدادات المتصفح.</p>
    </>
  ),
  returns: (s) => (
    <>
      <p>نريدك أن تكون راضياً عن طلبك. تشرح هذه السياسة كيف يتم الإرجاع والاستبدال واسترداد المال.</p>
      <h2>إذا غيّرت رأيك</h2>
      <p>بموجب المادة 55 من قانون حماية المستهلك اللبناني رقم 659/2005، عندما تشتري منا عن بُعد (مثلاً عبر واتساب أو هذا الموقع)، يحق لك العدول عن الشراء خلال 10 أيام من استلام طلبك. يجب أن تكون القطعة غير مستعملة، مع البطاقات والتغليف الأصلي.</p>
      <h2>قطع لا يمكن إرجاعها</h2>
      <ul>
        <li>القطع المصنوعة أو المخصّصة لك، مثل الأزياء الموحدة بشعارك أو المنتجات المصنوعة على مقاساتك، إلا إذا كانت معيبة أو مخالفة لما اتفقنا عليه.</li>
        <li>القطع التي تم ارتداؤها أو غسلها أو تعديلها.</li>
      </ul>
      <h2>القطع المعيبة أو الخاطئة</h2>
      <p>إذا كانت القطعة معيبة أو مختلفة عما طلبت، أبلغنا خلال 10 أيام من الاستلام. سنستبدلها أو نعيد لك المال، ونتحمل كلفة التوصيل.</p>
      <h2>كيف ترجع أو تستبدل</h2>
      <ol>
        <li>راسلنا على واتساب (<span dir="ltr">{biz(s, "ar").whatsapp}</span>) مع اسمك وما تريد إرجاعه.</li>
        <li>نتفق معك على الاستلام أو التسليم.</li>
        <li>نتحقق من القطعة عند استلامها.</li>
      </ol>
      <h2>استرداد المال</h2>
      <p>نعيد المال بالطريقة نفسها التي دفعت بها، خلال 7 أيام من استلامنا القطعة. إذا غيّرت رأيك، تتحمل أنت كلفة توصيل الإرجاع، ولا تُسترد كلفة التوصيل الأصلية.</p>
    </>
  ),
  delivery: (s) => (
    <>
      <p>{s.delivery_ar || s.delivery_en}</p>
      <h2>أين نوصل</h2>
      <p>إلى كل المناطق في لبنان.</p>
      <h2>الكلفة والمدة</h2>
      <p>تعتمد كلفة التوصيل والموعد المتوقع على منطقتك وطلبك. نؤكدهما معك عبر واتساب قبل إرسال أي شيء. القطع المصنوعة حسب الطلب مثل الأزياء الموحدة لها مدة إنتاج خاصة نذكرها في عرض السعر.</p>
      <h2>عند وصول طلبك</h2>
      <p>يرجى التحقق من طلبك عند استلامه. إذا كان هناك نقص أو عيب أو خطأ، تواصل معنا خلال 10 أيام. راجع <a href="/ar/legal/returns">سياسة الإرجاع</a>.</p>
    </>
  )
};

export function legalBody(doc: LegalDoc, locale: Locale, s: Settings) {
  return (locale === "ar" ? ar : en)[doc](s);
}
