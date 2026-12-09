// Server-side translation of the messages the API sends back (errors and
// a few notices). Routes keep throwing plain English; errorHandler()
// translates at the very end, based on the request's language.
//
// The language comes from the Accept-Language header, which the website
// sets on every call to the language the person picked.
// See docs/Features/Arabic and RTL.md
export const LANGS = ['en', 'ar'];

export function langOf(req) {
  return /^ar\b/i.test(req.get?.('accept-language') || '') ? 'ar' : 'en';
}

// API field names -> words people understand, in each language.
const FIELDS = {
  en: {
    accountType: 'Account type', budgetMax: 'Maximum budget', budgetMin: 'Minimum budget', businessName: 'Business name',
    businessRegNumber: 'CR number', category: 'Category', city: 'City', code: 'Code', comment: 'Comment',
    conversationId: 'Conversation', country: 'Country', currency: 'Currency', currentPassword: 'Current password',
    dateOfBirth: 'Date of birth', decision: 'Decision', description: 'Details', displayName: 'Name', email: 'Email',
    idNumber: 'ID number', idType: 'ID type', legalName: 'Full legal name', listingId: 'Request', message: 'Message',
    neededBy: 'Needed by', rent: 'Rent', bedrooms: 'Bedrooms', jobType: 'Job type', section: 'Section', note: 'Note', offerPrice: 'Price', password: 'Password', reason: 'Reason', stars: 'Stars',
    status: 'Status', title: 'Title', token: 'Link', avatar: 'Profile photo', cover: 'Cover photo', shopArea: 'Shop area', shopHours: 'Opening hours', bio: 'About you', interests: 'Interests', story: 'Your story', q: 'Words', minBudget: 'Minimum budget', image: 'Photo', action: 'Answer', docFront: 'Front of ID', docBack: 'Back of ID', selfie: 'Selfie',
    businessDoc: 'Business registration document', images: 'Photos', language: 'Language', banned: 'banned', contactRule: 'Who can make offers', shortName: 'First name only', condition: 'Condition', warranty: 'Warranty', returns: 'Returns', validUntil: 'Price valid until', kind: 'Problem', details: 'Details', awayUntil: 'Away until', outcome: 'Outcome', acceptTerms: 'Terms', accept: 'Terms', token: 'Card', video: 'Video', topic: 'Topic', parts: 'Number of payments', every: 'How often', firstDue: 'First payment date',
  },
  ar: {
    accountType: 'نوع الحساب', budgetMax: 'الحد الأقصى للميزانية', budgetMin: 'الحد الأدنى للميزانية', businessName: 'الاسم التجاري',
    businessRegNumber: 'رقم السجل التجاري', category: 'الفئة', city: 'المدينة', code: 'الرمز', comment: 'التعليق',
    conversationId: 'المحادثة', country: 'الدولة', currency: 'العملة', currentPassword: 'كلمة المرور الحالية',
    dateOfBirth: 'تاريخ الميلاد', decision: 'القرار', description: 'التفاصيل', displayName: 'الاسم', email: 'البريد الإلكتروني',
    idNumber: 'رقم الهوية', idType: 'نوع الهوية', legalName: 'الاسم الكامل', listingId: 'الطلب', message: 'الرسالة',
    neededBy: 'تاريخ الحاجة', rent: 'الإيجار', bedrooms: 'غرف النوم', jobType: 'نوع الوظيفة', section: 'القسم', note: 'الملاحظة', offerPrice: 'السعر', password: 'كلمة المرور', reason: 'السبب', stars: 'عدد النجوم',
    status: 'الحالة', title: 'العنوان', token: 'الرابط', avatar: 'الصورة الشخصية', cover: 'صورة الغلاف', shopArea: 'منطقة المتجر', shopHours: 'ساعات العمل', bio: 'نبذة عنك', interests: 'الاهتمامات', story: 'قصتك', q: 'الكلمات', minBudget: 'الحد الأدنى للميزانية', image: 'الصورة', action: 'الرد', docFront: 'الوجه الأمامي للهوية', docBack: 'الوجه الخلفي للهوية',
    selfie: 'الصورة الشخصية', businessDoc: 'مستند السجل التجاري', images: 'الصور', language: 'اللغة', banned: 'banned', contactRule: 'من يمكنه تقديم العروض', shortName: 'الاسم الأول فقط', condition: 'الحالة', warranty: 'الضمان', returns: 'الإرجاع', validUntil: 'السعر صالح حتى', kind: 'المشكلة', details: 'التفاصيل', awayUntil: 'غائب حتى', outcome: 'النتيجة', acceptTerms: 'الشروط', accept: 'الشروط', token: 'البطاقة', video: 'الفيديو', topic: 'الموضوع', parts: 'عدد الدفعات', every: 'كل', firstDue: 'تاريخ أول دفعة',
  },
};
const field = (lang, f) => FIELDS[lang][f] ?? f;

// Exact messages -> Arabic.
const AR = {
  'Please log in first.': 'يُرجى تسجيل الدخول أولًا.',
  'This account has been suspended.': 'تم إيقاف هذا الحساب.',
  'Please verify your email address first.': 'يُرجى تأكيد بريدك الإلكتروني أولًا.',
  'Please agree to the identity check first.': 'يُرجى الموافقة على التحقق من الهوية أولًا.',
  // Phone codes (session 102)
  'Please confirm your mobile number first.': 'يُرجى تأكيد رقم هاتفك المحمول أولًا.',
  'Phone codes are not available yet. Please use the ID check.': 'رموز الهاتف غير متاحة بعد. يُرجى استخدام التحقق من الهوية.',
  'Please enter a Bahrain mobile number: 8 digits starting with 3 or 6.': 'يُرجى إدخال رقم هاتف محمول بحريني: 8 أرقام تبدأ بـ 3 أو 6.',
  'This number is already used by another account.': 'هذا الرقم مستخدم في حساب آخر.',
  'Too many codes today. Please try again tomorrow.': 'طلبت رموزًا كثيرة اليوم. يُرجى المحاولة غدًا.',
  "We couldn't send the text. Please try again later.": 'تعذّر إرسال الرسالة النصية. يُرجى المحاولة لاحقًا.',
  'You need to complete identity verification (KYC) first.': 'يجب عليك إكمال التحقق من الهوية أولًا.',
  'Admins only.': 'للمشرفين فقط.',
  'An account with this email already exists.': 'يوجد حساب بهذا البريد الإلكتروني بالفعل.',
  'Wrong email or password.': 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
  'Email is already verified.': 'البريد الإلكتروني مؤكَّد بالفعل.',
  'This code has expired. Request a new one.': 'انتهت صلاحية هذا الرمز. اطلب رمزًا جديدًا.',
  'Too many wrong codes. Request a new one.': 'أدخلت رموزًا خاطئة كثيرة. اطلب رمزًا جديدًا.',
  'That code is not correct.': 'هذا الرمز غير صحيح.',
  "We couldn't send the email right now. Please try again in a minute.": 'تعذّر إرسال البريد الآن. يُرجى المحاولة بعد دقيقة.',
  'This reset link is invalid or has expired. Please request a new one.': 'رابط إعادة التعيين غير صالح أو منتهي الصلاحية. يُرجى طلب رابط جديد.',
  'Your current password is not correct.': 'كلمة المرور الحالية غير صحيحة.',
  'Too many attempts. Please wait a few minutes.': 'محاولات كثيرة. يُرجى الانتظار بضع دقائق.',
  'If an account exists for that email, a reset link is on its way.': 'إذا كان هناك حساب بهذا البريد فسيصله رابط إعادة التعيين.',
  'Verify your email before identity verification.': 'أكّد بريدك الإلكتروني قبل التحقق من الهوية.',
  'Your verification is already being reviewed.': 'طلب التحقق الخاص بك قيد المراجعة بالفعل.',
  'You are already verified.': 'حسابك موثَّق بالفعل.',
  'This ID document is already linked to another account.': 'هذه الهوية مرتبطة بحساب آخر بالفعل.',
  'Minimum budget cannot be higher than maximum budget.': 'لا يمكن أن يكون الحد الأدنى للميزانية أعلى من الحد الأقصى.',
  'Ads may not ask for money before a viewing or before a job starts (transfers, gift cards, crypto, fees). Unc removes these: they are the most common scam.': 'لا يُسمح للإعلانات بطلب مال قبل المعاينة أو قبل بدء العمل (تحويلات، بطاقات هدايا، عملات رقمية، رسوم). يحذف Unc هذه الإعلانات لأنها أكثر أنواع الاحتيال شيوعاً.',
  "Please don't put phone numbers, links or emails in the ad. People reply through the ad's chat on Unc, so your number stays private.": 'من فضلك لا تضع أرقام هواتف أو روابط أو بريداً إلكترونياً في الإعلان. يرد الناس عبر محادثة الإعلان على Unc، فيبقى رقمك خاصاً.',
  'You already have an open ad with this title. Edit that one instead of posting it again.': 'لديك إعلان مفتوح بهذا العنوان. عدّله بدلاً من نشره مرة أخرى.',
  'You can post up to 5 ads a day. Please try again tomorrow.': 'يمكنك نشر 5 إعلانات في اليوم كحد أقصى. حاول مرة أخرى غداً.',
  'Please enter your CR number as it appears on Sijilat, for example 12345-1.': 'من فضلك أدخل رقم السجل التجاري كما يظهر في سجلات، مثل 12345-1.',
  'This CR is already used by another business account on Unc.': 'هذا السجل التجاري مستخدم في حساب تجاري آخر على Unc.',
  'Please choose a pack.': 'من فضلك اختر باقة.',
  'Nothing to pay.': 'لا يوجد مبلغ للدفع.',
  'Your bank declined the payment. Please update your card and try again.': 'رفض البنك الدفع. من فضلك حدّث بطاقتك وحاول مرة أخرى.',
  'This is for business accounts.': 'هذه الصفحة للحسابات التجارية.',
  'Only the business owner can do this.': 'صاحب النشاط التجاري فقط يمكنه القيام بذلك.',
  'Receipt not found.': 'الإيصال غير موجود.',
  'Ads are free for businesses during the launch period.': 'الإعلانات مجانية للأنشطة التجارية خلال فترة الإطلاق.',
  'Members without an ID check can start 5 new chats a day. Get ID-checked to message more people.': 'يمكن للأعضاء غير الموثّقين بدء 5 محادثات جديدة في اليوم. وثّق هويتك لمراسلة المزيد.',
  'This advertiser only takes messages from ID-checked members.': 'يقبل هذا المعلن الرسائل من الأعضاء الموثّقين فقط.',
  'You are already the owner of this business.': 'أنت صاحب هذا النشاط التجاري بالفعل.',
  'A team can have up to 10 people.': 'يمكن أن يضم الفريق 10 أشخاص كحد أقصى.',
  'This person is already on your team.': 'هذا الشخص في فريقك بالفعل.',
  'Switch back to your own account first.': 'ارجع إلى حسابك الشخصي أولاً.',
  'Invitation not found.': 'الدعوة غير موجودة.',
  'You are not on this business team.': 'أنت لست ضمن فريق هذا النشاط التجاري.',
  'Only open requests can be edited.': 'يمكن تعديل الطلبات المفتوحة فقط.',
  'Only the person who posted this request can change it.': 'فقط صاحب هذا الطلب يمكنه تغييره.',
  'That conversation is not about this request.': 'هذه المحادثة لا تخص هذا الطلب.',
  'This deal has already been rated, so it can no longer be changed.': 'تم تقييم هذه الصفقة بالفعل، لذا لم يعد بالإمكان تغييرها.',
  'This request is no longer accepting offers.': 'هذا الطلب لم يعد يستقبل عروضًا.',
  'You cannot make an offer on your own request.': 'لا يمكنك تقديم عرض على طلبك.',
  'You already contacted this buyer about this request.': 'لقد تواصلت مع هذا المشتري بخصوص هذا الطلب بالفعل.',
  'This request is closed, so the conversation is read-only.': 'هذا الطلب مغلق، لذا المحادثة للقراءة فقط.',
  "This member's account has been suspended, so you can't message them.": 'تم إيقاف حساب هذا العضو، لذا لا يمكنك مراسلته.',
  'Say what you are reporting.': 'حدّد ما الذي تُبلغ عنه.',
  'You already rated this deal.': 'لقد قيّمت هذه الصفقة بالفعل.',
  'This submission was already reviewed.': 'تمت مراجعة هذا الطلب بالفعل.',
  'You cannot ban yourself.': 'لا يمكنك حظر نفسك.',
  'Choose up to 8 interests from the list.': 'اختر حتى 8 اهتمامات من القائمة.',
  "You can't save your own request.": 'لا يمكنك حفظ طلبك أنت.',
  'This browser sent an invalid notification subscription.': 'أرسل هذا المتصفح اشتراك إشعارات غير صالح.',
  'That message has no price to answer.': 'هذه الرسالة لا تحتوي على سعر للرد عليه.',
  "You can't answer your own price.": 'لا يمكنك الرد على سعرك أنت.',
  'A newer price has been offered since. Answer that one instead.': 'تم عرض سعر أحدث منذ ذلك الحين. ردّ عليه بدلاً من هذا.',
  'This price has already been answered.': 'تم الرد على هذا السعر من قبل.',
  'Message not found.': 'الرسالة غير موجودة.',
  'You already shared a story about this deal.': 'سبق أن شاركت قصة عن هذه الصفقة.',
  'Story not found.': 'القصة غير موجودة.',
  "Please don't add phone numbers, links, emails or @handles here. Buyers contact you through their requests.": 'من فضلك لا تضف أرقام هواتف أو روابط أو بريداً إلكترونياً أو معرّفات @ هنا. يتواصل معك المشترون عبر طلباتهم.',
  'Only business accounts have a shop page.': 'صفحة المتجر متاحة للحسابات التجارية فقط.',
  'Opening hours are not valid. Use a time like 09:00 for each open day.': 'ساعات العمل غير صالحة. استخدم وقتاً مثل 09:00 لكل يوم عمل.',
  'Choose at least one thing to watch for: words, a category, a city or a budget.': 'اختر شيئاً واحداً على الأقل للمتابعة: كلمات أو فئة أو مدينة أو ميزانية.',
  'Alert not found.': 'التنبيه غير موجود.',
  'Only open requests can be kept open. Reopen it instead.': 'يمكن إبقاء الطلبات المفتوحة فقط. أعد فتحه بدلاً من ذلك.',
  "You can't contact this member.": 'لا يمكنك التواصل مع هذا العضو.',
  "You can't message this member.": 'لا يمكنك مراسلة هذا العضو.',
  "You can't block yourself.": 'لا يمكنك حظر نفسك.',
  "You can't favourite yourself.": 'لا يمكنك إضافة نفسك إلى المفضلة.',
  'Only the seller can send a proof photo, and it needs a photo.': 'البائع فقط يمكنه إرسال صورة إثبات، ويجب أن تحتوي على صورة.',
  'Only the buyer can ask for a proof photo.': 'المشتري فقط يمكنه طلب صورة إثبات.',
  'You already asked for a proof photo.': 'لقد طلبت صورة إثبات من قبل.',
  'Offer details go with a seller’s price.': 'تفاصيل العرض تُضاف مع سعر البائع.',
  'Choose a date from today up to 60 days ahead.': 'اختر تاريخاً من اليوم وحتى 60 يوماً قادمة.',
  'This price has expired. Ask the seller for a new one.': 'انتهت صلاحية هذا السعر. اطلب من البائع سعراً جديداً.',
  'You already told us about this deal. Our team will be in touch by email.': 'لقد أبلغتنا عن هذه الصفقة من قبل. سيتواصل معك فريقنا عبر البريد الإلكتروني.',
  'Admin accounts cannot be deleted here.': 'لا يمكن حذف حسابات المشرفين من هنا.',
  'Your password is not correct.': 'كلمة المرور غير صحيحة.',
  'The new budget must be higher than the current one.': 'يجب أن تكون الميزانية الجديدة أعلى من الحالية.',
  'You can raise the budget once a day.': 'يمكنك رفع الميزانية مرة واحدة في اليوم.',
  'Please read and accept the Terms to create an account.': 'يرجى قراءة الشروط والموافقة عليها لإنشاء حساب.',
  'Please read and accept the Terms first.': 'يرجى قراءة الشروط والموافقة عليها أولاً.',
  'Please add a payment card first.': 'يرجى إضافة بطاقة دفع أولاً.',
  'This card could not be read. Please check it and try again.': 'تعذّرت قراءة هذه البطاقة. يرجى التحقق منها والمحاولة مجدداً.',
  'This card has expired.': 'انتهت صلاحية هذه البطاقة.',
  'Your bank declined this card. Please try another card.': 'رفض بنكك هذه البطاقة. يرجى تجربة بطاقة أخرى.',
  'Card payments are not connected yet. Please try again later.': 'مدفوعات البطاقات غير متصلة بعد. يرجى المحاولة لاحقاً.',
  'Agree a price first, then you can plan paying in parts.': 'اتفقا على سعر أولاً، ثم يمكنكما تقسيم الدفع.',
  'This chat already has a payment plan.': 'لهذه المحادثة خطة دفع بالفعل.',
  'Choose a first payment date from today up to 30 days ahead.': 'اختر تاريخ أول دفعة من اليوم وحتى 30 يوماً قادمة.',
  'The price is too small to split into that many parts.': 'السعر أصغر من أن يُقسّم إلى هذا العدد من الدفعات.',
  'This plan has already been answered.': 'تم الرد على هذه الخطة من قبل.',
  "You can't answer your own plan.": 'لا يمكنك الرد على خطتك.',
  "You can't cancel this plan.": 'لا يمكنك إلغاء هذه الخطة.',
  'This plan is not running.': 'هذه الخطة غير سارية.',
  'Payment not found.': 'الدفعة غير موجودة.',
  'Plan not found.': 'الخطة غير موجودة.',
  'Only the buyer can mark a payment as paid.': 'المشتري فقط يمكنه تعليم الدفعة كمدفوعة.',
  'This payment is already marked as paid.': 'هذه الدفعة معلّمة كمدفوعة بالفعل.',
  'Only the seller can confirm a payment was received.': 'البائع فقط يمكنه تأكيد استلام الدفعة.',
  'This payment is already confirmed.': 'هذه الدفعة مؤكدة بالفعل.',
  'The video must be an MP4, MOV or WebM file.': 'يجب أن يكون الفيديو بصيغة MP4 أو MOV أو WebM.',
  'The video is too large (max 25 MB).': 'الفيديو كبير جداً (الحد الأقصى 25 ميغابايت).',
  'Question not found.': 'السؤال غير موجود.',
  'You already have 3 open questions. Please wait for an answer, or close one.': 'لديك 3 أسئلة مفتوحة. يرجى انتظار الرد أو إغلاق أحدها.',
  'This question is closed. Please ask a new one.': 'هذا السؤال مغلق. يرجى طرح سؤال جديد.',
  'shortName must be true or false.': 'قيمة إظهار الاسم الأول يجب أن تكون true أو false.',
  'Shops always show their full name.': 'تظهر المتاجر باسمها الكامل دائماً.',
  'Only shops can make offers on this request.': 'المتاجر فقط يمكنها تقديم عروض على هذا الطلب.',
  'Only sellers rated 4★ or more can make offers on this request.': 'فقط البائعون بتقييم ٤★ أو أكثر يمكنهم تقديم عروض على هذا الطلب.',
  "This request is only open to the buyer's favourite sellers.": 'هذا الطلب مفتوح فقط للبائعين المفضلين لدى المشتري.',
  'hideActivity must be true or false.': 'قيمة إخفاء النشاط يجب أن تكون true أو false.',
  'emailOffers must be true or false.': 'قيمة رسائل العروض يجب أن تكون true أو false.',
  'Notifications are not turned on for any of your devices yet.': 'الإشعارات غير مفعّلة على أي من أجهزتك بعد.',
  'banned must be true or false.': 'قيمة الحظر يجب أن تكون true أو false.',
  'Please enter a valid email address.': 'يُرجى إدخال بريد إلكتروني صحيح.',
  'Password needs at least 8 characters with letters and numbers.': 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل وتتضمن حروفًا وأرقامًا.',
  'Conversation not found.': 'المحادثة غير موجودة.',
  'Deal not found.': 'الصفقة غير موجودة.',
  'Member not found.': 'العضو غير موجود.',
  'Request not found.': 'الطلب غير موجود.',
  'This request does not exist or is no longer open.': 'هذا الطلب غير موجود أو لم يعد مفتوحًا.',
  'Not found': 'غير موجود',
  'File not found': 'الملف غير موجود',
  'Unknown API route': 'مسار غير معروف',
  'File is too large (max 5 MB).': 'الملف كبير جدًا (الحد الأقصى 5 ميغابايت).',
  'Too many files.': 'عدد الملفات كبير جدًا.',
  'Too many files, or an unexpected file field.': 'عدد الملفات كبير جدًا، أو أن هناك ملفًا غير متوقع.',
  'Too many form fields.': 'عدد الحقول كبير جدًا.',
  'A form field is too long.': 'أحد الحقول طويل جدًا.',
  'The request could not be read. Please try again.': 'تعذّرت قراءة الطلب. يُرجى المحاولة مرة أخرى.',
  'Something went wrong on our side.': 'حدث خطأ من جهتنا.',
};

// Messages built from a template (validators, uploads): [English pattern,
// function(lang, ...captured parts) -> message]. English output is also
// improved here (field labels instead of API names like "legalName").
const PATTERNS = [
  [/^(\w+) is required\.$/, (l, f) => (l === 'ar' ? `${field(l, f)} مطلوب.` : `${field(l, f)} is required.`)],
  [/^(\w+) must be at least (\d+) characters\.$/, (l, f, n) => (l === 'ar' ? `${field(l, f)}: ${n} أحرف على الأقل.` : `${field(l, f)} must be at least ${n} characters.`)],
  [/^(\w+) must be at most (\d+) characters\.$/, (l, f, n) => (l === 'ar' ? `${field(l, f)}: ${n} حرفًا كحد أقصى.` : `${field(l, f)} must be at most ${n} characters.`)],
  [/^(\w+) must be a whole number between (\d+) and (\d+)\.$/, (l, f, a, b) => (l === 'ar' ? `${field(l, f)} يجب أن يكون رقمًا صحيحًا بين ${a} و${b}.` : `${field(l, f)} must be a whole number between ${a} and ${b}.`)],
  [/^(\w+) must be one of: (.+)\.$/, (l, f, list) => (l === 'ar' ? `قيمة ${field(l, f)} غير صالحة.` : `${field(l, f)} must be one of: ${list}.`)],
  [/^(\w+) must be a date like 2026-01-31\.$/, (l, f) => (l === 'ar' ? `${field(l, f)} يجب أن يكون تاريخًا صحيحًا.` : `${field(l, f)} must be a valid date.`)],
  [/^Please upload (\w+)\.$/, (l, f) => (l === 'ar' ? `يُرجى رفع: ${field(l, f)}.` : `Please upload: ${field(l, f)}.`)],
  [/^"(\w+)" must be a JPG, PNG or WEBP image( or a PDF)?\.$/, (l, f, pdf) => (l === 'ar'
    ? `${field(l, f)}: يجب أن يكون صورة JPG أو PNG أو WEBP${pdf ? ' أو ملف PDF' : ''}.`
    : `${field(l, f)} must be a JPG, PNG or WEBP image${pdf ? ' or a PDF' : ''}.`)],
  [/^You must be at least (\d+) years old\.$/, (l, n) => (l === 'ar' ? `يجب أن يكون عمرك ${n} عامًا على الأقل.` : `You must be at least ${n} years old.`)],
  [/^A request can have at most (\d+) photos\.$/, (l, n) => (l === 'ar' ? `يمكن أن يحتوي الطلب على ${n} صور كحد أقصى.` : `A request can have at most ${n} photos.`)],
  [/^You can have up to (\d+) alerts\. Delete one first\.$/, (l, n) => (l === 'ar' ? `يمكنك إنشاء ${n} تنبيهات كحد أقصى. احذف واحداً أولاً.` : `You can have up to ${n} alerts. Delete one first.`)],
  [/^Ratings can only be left within (\d+) days of the deal\.$/, (l, n) => (l === 'ar' ? `لا يمكن التقييم إلا خلال ${n} يومًا من الصفقة.` : `Ratings can only be left within ${n} days of the deal.`)],
];

export function translateMessage(message, lang) {
  if (typeof message !== 'string') return message;
  for (const [re, make] of PATTERNS) {
    const m = message.match(re);
    if (m) return make(lang, ...m.slice(1));
  }
  return lang === 'ar' ? AR[message] ?? message : message;
}

// For tests: every exact message has an Arabic version.
export const _arabicMessages = AR;
