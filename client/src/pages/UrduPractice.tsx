import { ArrowRight, BookOpen, Check, ChevronDown, Clock3, FileText, Gauge, Keyboard, Lightbulb, MousePointer2, Sparkles, Swords, Target, Trophy, TrendingUp, Zap } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PageWrapper } from '../components/layout/PageWrapper';
import { URDU_PRACTICE_CATEGORIES } from '../data/urduPracticeTypes';
import { useSeo } from '../hooks/useSeo';
import './UrduPractice.css';
import './PracticeChoiceCards.css';

const urduTips = [
  'درست انگلیوں کی پوزیشن برقرار رکھیں۔',
  'درستگی پر توجہ دیں، پھر رفتار بڑھائیں۔',
  'باقاعدگی سے مشق کریں۔',
  'کی بورڈ کو دیکھے بغیر ٹائپ کرنے کی کوشش کریں۔',
  'آرام دہ پوزیشن میں بیٹھ کر ٹائپ کریں۔',
  'مشکل الفاظ پر آہستہ آہستہ مشق جاری رکھیں۔',
];

const guides = [
  { title: 'اردو ٹائپنگ پریکٹس کیسے کام کرتی ہے؟', text: 'مشق کے دوران سامنے دکھائے گئے اردو متن کو اسی ترتیب سے ٹائپ کریں۔ ہر سیشن میں مدت اور مشکل کی سطح منتخب کریں، پھر اپنی رفتار، درستگی اور بار بار ہونے والی غلطیوں پر توجہ دیں۔' },
  { title: 'اپنی اردو ٹائپنگ کی رفتار کیسے بہتر بنائیں؟', text: 'روزانہ چند منٹ کی مستقل مشق کریں۔ پہلے حروف اور عام جوڑوں پر قابو پائیں، پھر الفاظ اور جملوں کی طرف بڑھیں۔ رفتار اسی وقت بڑھائیں جب انگلیوں کی حرکت پُرسکون اور درست ہو۔' },
  { title: 'اردو ٹائپنگ میں درستگی کیوں اہم ہے؟', text: 'درست ٹائپنگ سے بار بار اصلاح کی ضرورت کم ہوتی ہے اور تحریر سمجھنے میں آسان رہتی ہے۔ صاف اور درست عادتیں بنانے کے بعد رفتار بہتر کرنا زیادہ آسان ہوتا ہے۔' },
  { title: 'مختلف پریکٹس موڈز کا تعارف', text: 'حروف اور مجموعے بنیادی کلیدوں کی مشق کے لیے ہیں۔ الفاظ اور جملے روانی بناتے ہیں، جبکہ پیراگراف طویل متن پر توجہ برقرار رکھنے میں مدد دیتے ہیں۔ اپنی عبارت کے لیے Custom Text منتخب کریں۔' },
  { title: 'اردو ٹائپنگ شروع کرنے والوں کے لیے مشورے', text: 'آسان مواد سے آغاز کریں، کی بورڈ کی ترتیب سیکھیں، اور غلطی ہونے پر رفتار کم کر دیں۔ ہر مشق کے بعد ایک ایسی کلید یا لفظ نوٹ کریں جس پر مزید کام کرنا ہے۔' },
];

const faqs = [
  { question: 'میں مفت میں اردو ٹائپنگ کی مشق کیسے کروں؟', answer: 'اس صفحے پر اپنی پسند کا مشق موڈ منتخب کریں، پھر دورانیہ اور مشکل کی سطح چن کر سیشن شروع کریں۔ تمام بنیادی مشقیں مفت دستیاب ہیں۔' },
  { question: 'ابتدائی افراد کو کس مشق سے آغاز کرنا چاہیے؟', answer: 'حروف سے شروع کریں تاکہ کلیدوں کی جگہ پہچان سکیں۔ جب بنیادی حروف آسان لگنے لگیں تو عام مجموعوں اور الفاظ کی مشق کریں۔' },
  { question: 'اردو ٹائپنگ کی رفتار کیسے بڑھائی جا سکتی ہے؟', answer: 'مختصر مگر باقاعدہ سیشن کریں، درست انگلیوں کی پوزیشن اپنائیں اور کی بورڈ دیکھنے کے بجائے متن پر توجہ رکھیں۔ غلطیاں بڑھیں تو کچھ دیر رفتار کم کریں۔' },
  { question: 'ٹائپنگ میں درستگی رفتار سے پہلے کیوں ضروری ہے؟', answer: 'غلطیوں کو درست کرنے میں اضافی وقت لگتا ہے۔ درست حرکتیں مضبوط ہونے سے آپ اعتماد کے ساتھ آہستہ آہستہ رفتار بڑھا سکتے ہیں۔' },
  { question: 'کیا میں اپنا اردو متن مشق کے لیے استعمال کر سکتا ہوں؟', answer: 'جی ہاں۔ Custom Text میں اپنی عبارت درج کریں اور اسی مواد کو ٹائپ کرنے کی مشق کریں۔ اس سے آپ اپنے مطلوبہ الفاظ اور جملوں پر توجہ دے سکتے ہیں۔' },
  { question: 'مجھے کتنی دیر مشق کرنی چاہیے؟', answer: 'روزانہ پانچ سے دس منٹ کی توجہ کے ساتھ کی گئی مشق ایک اچھا آغاز ہے۔ مختصر سیشن کو باقاعدگی سے دہرانا ایک طویل اور غیر مستقل سیشن سے زیادہ آسان رہتا ہے۔' },
];

const relatedPages = [
  { title: 'Urdu Typing Test', description: 'اپنی اردو ٹائپنگ کی رفتار اور درستگی جانچیں۔', to: '/urdu-typing-test/setup', icon: Keyboard },
  { title: 'Urdu Typing Learn', description: 'مرحلہ وار اسباق کے ساتھ اردو کی بورڈ سیکھیں۔', to: '/urdu-lessons', icon: BookOpen },
  { title: 'Urdu Typing Progress', description: 'اپنی اردو مشق اور کارکردگی کا ریکارڈ دیکھیں۔', to: '/progress/urdu', icon: TrendingUp },
  { title: 'Typing Resources', description: 'اردو کی بورڈ لے آؤٹ اور مددگار مواد دیکھیں۔', to: '/resources/keyboard-layouts', icon: FileText },
  { title: 'Typing Challenge', description: 'دوستوں کے ساتھ ٹائپنگ چیلنج میں حصہ لیں۔', to: '/challenge', icon: Swords },
  { title: 'Urdu Achievements', description: 'اپنی اردو ٹائپنگ کی کامیابیاں اور بیجز دیکھیں۔', to: '/progress/urdu/achievements', icon: Trophy },
];

function UrduPracticeIllustration() {
  return (
    <div className="up-hero-art" aria-label="Urdu typing laptop illustration">
      <div className="up-art-glow" />
      <div className="up-art-arch up-art-arch-one" /><div className="up-art-arch up-art-arch-two" />
      <div className="up-art-building up-art-building-one"><i /><i /><i /></div>
      <div className="up-art-building up-art-building-two"><i /><i /><i /></div>
      <div className="up-art-minaret"><span /></div>
      <div className="up-art-large-letter" lang="ur" dir="rtl">ا</div>
      <div className="up-art-star up-art-star-one">✦</div><div className="up-art-star up-art-star-two">✦</div>
      <div className="up-art-laptop">
        <div className="up-art-screen">
          <div className="up-art-screen-bar"><span /><span /><span /></div>
          <div className="up-art-screen-brand"><Keyboard size={14} /> Typeoye</div>
          <div className="up-art-screen-urdu" lang="ur" dir="rtl">اردو ٹائپنگ پریکٹس</div>
          <div className="up-art-screen-copy" lang="ur" dir="rtl">درستگی کے ساتھ ٹائپ کریں</div>
          <div className="up-art-typing-line"><i /><i /><i /><i /><b /></div>
          <div className="up-art-keys"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
        </div>
        <div className="up-art-laptop-base"><span /></div>
      </div>
          <div className="up-art-metric"><span><Gauge size={17} /></span><small>URDU PRACTICE</small><b lang="ur" dir="rtl">رفتار <em>·</em> درستگی</b><div><i /><i /><i /><i /><i /><i /></div></div>
      <div className="up-art-wave up-art-wave-one" /><div className="up-art-wave up-art-wave-two" />
    </div>
  );
}

function UrduHandsIllustration() {
  return (
    <div className="up-hands-art" aria-label="کی بورڈ پر ٹائپ کرتے ہاتھوں کی تصویر">
      <div className="up-hands-spark">✦</div>
      <div className="up-hand-shape up-hand-left"><i /><i /><i /><i /><b /></div>
      <div className="up-hand-shape up-hand-right"><i /><i /><i /><i /><b /></div>
      <div className="up-hands-keyboard">{Array.from({ length: 28 }, (_, i) => <i key={i} />)}</div>
      <MousePointer2 size={18} className="up-hands-pointer" />
    </div>
  );
}

export default function UrduPractice() {
  useSeo({
    title: 'Urdu Typing Practice – Improve Your Urdu Typing Speed | Typeoye',
    description: 'Practice Urdu typing online for free with Typeoye. Drill Urdu characters, combinations, words, sentences and paragraphs, or paste your own text. Improve speed and accuracy.',
    canonicalPath: '/urdu-practice',
  });
  const navigate = useNavigate();

  return (
    <PageWrapper noHeader fullWidth manageTitle={false} className="urdu-practice-page-wrap">
      <div className="urdu-practice-page">
        <div className="up-shell">
          <section className="up-hero" aria-labelledby="up-main-title">
            <div className="up-hero-copy">
              <span className="up-eyebrow"><Keyboard size={15} /> Typeoye Practice</span>
              <h1 id="up-main-title">Urdu Typing Practice</h1>
              <h2>Improve Your Typing Skills</h2>
              <p>Choose what to practice, then pick a duration and difficulty. Concentrate on your Urdu typing speed and accuracy.</p>
              <p className="up-hero-urdu" lang="ur" dir="rtl">اپنی اردو ٹائپنگ کی رفتار اور درستگی بہتر بنائیں۔</p>
              <button className="up-primary-button" onClick={() => navigate('/urdu-practice/characters')}>
                Start Practicing Now <ArrowRight size={17} />
              </button>
              <div className="up-hero-note" lang="ur" dir="rtl"><Check size={15} /> آسان، مفت اور اپنی رفتار کے مطابق مشق</div>
            </div>
            <UrduPracticeIllustration />
          </section>

          <section className="up-choose" data-testid="urdu-practice-categories" aria-labelledby="up-options-title">
            <div className="up-section-heading">
              <span className="up-heading-icon"><Target size={19} /></span>
              <span className="up-kicker" lang="ur" dir="rtl">اپنی مشق منتخب کریں</span>
              <h2 id="up-options-title">Choose your drill</h2>
              <p>Choose a practice mode to improve your Urdu typing speed and accuracy.</p>
            </div>
            <div className="up-card-grid">
              {URDU_PRACTICE_CATEGORIES.map(({ key, slug, labelUr, labelEn, desc, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  data-testid={`urdu-practice-category-${slug}`}
                  onClick={() => navigate(`/urdu-practice/${slug}`)}
                  className="up-option-card"
                >
                  <span className={`up-option-icon up-icon-${slug}`}><Icon size={21} /></span>
                  <span className="up-option-copy">
                    <strong lang="ur" dir="rtl">{labelUr}</strong>
                    <span><b>{labelEn}</b> · {desc}</span>
                  </span>
                  <ArrowRight size={18} className="up-option-arrow" />
                </button>
              ))}
              <button type="button" data-testid="urdu-practice-category-quick" onClick={() => navigate('/urdu-practice/words')} className="up-option-card up-option-quick">
                <span className="up-option-icon up-icon-quick"><Zap size={21} /></span>
                <span className="up-option-copy">
                  <span className="up-quick-title"><strong lang="ur" dir="rtl">کوئک ٹائپنگ</strong><em>RECOMMENDED</em></span>
                  <span><b>Quick Practice</b> · <span lang="ur" dir="rtl">شروع کرنے کے لیے الفاظ کی مشق کا شارٹ کٹ</span></span>
                </span>
                <ArrowRight size={18} className="up-option-arrow" />
              </button>
            </div>
          </section>

          <div className="up-education-grid">
            <section className="up-info-card up-benefits-card">
              <div className="up-info-heading"><span className="up-info-icon up-info-icon-blue"><Trophy size={19} /></span><span><small lang="ur" dir="rtl">روزانہ کی مشق، مستقل بہتری</small><h2 lang="ur" dir="rtl">Urdu Typing Practice کے فوائد</h2></span></div>
              <p lang="ur" dir="rtl">باقاعدہ اردو ٹائپنگ پریکٹس سے کی بورڈ کی ترتیب پہچاننے، درست حروف منتخب کرنے اور مسلسل رفتار برقرار رکھنے میں مدد ملتی ہے۔ مشق کے ساتھ عام غلطیاں کم ہو سکتی ہیں، لکھنے کا اعتماد بڑھ سکتا ہے اور روزمرہ اردو متن ٹائپ کرنا زیادہ آسان محسوس ہوتا ہے۔</p>
              <UrduHandsIllustration />
              <div className="up-benefit-tags" lang="ur" dir="rtl"><span><Check size={13} /> بہتر درستگی</span><span><Check size={13} /> کی بورڈ سے واقفیت</span><span><Check size={13} /> زیادہ اعتماد</span></div>
            </section>

            <section className="up-info-card up-tips-card">
              <div className="up-info-heading"><span className="up-info-icon up-info-icon-violet"><Lightbulb size={19} /></span><span><small lang="ur" dir="rtl">آسان اور کارآمد عادتیں</small><h2 lang="ur" dir="rtl">Urdu Typing کے لیے Useful Tips</h2></span></div>
              <ul className="up-tips-list" lang="ur" dir="rtl">
                {urduTips.map((tip) => <li key={tip}><span><Check size={14} /></span><p>{tip}</p></li>)}
              </ul>
              <div className="up-tip-note" lang="ur" dir="rtl"><Sparkles size={17} /><span>ہر سیشن میں ایک چھوٹا ہدف منتخب کریں اور اپنی پیش رفت پر توجہ دیں۔</span></div>
            </section>
          </div>

          <section className="up-guides" aria-labelledby="up-guide-title">
            <div className="up-section-heading up-guides-heading">
              <span className="up-heading-icon"><TrendingUp size={19} /></span>
              <span className="up-kicker" lang="ur" dir="rtl">مشق کے بارے میں رہنمائی</span>
              <h2 id="up-guide-title" lang="ur" dir="rtl">اردو ٹائپنگ بہتر بنانے کے طریقے</h2>
              <p lang="ur" dir="rtl">رفتار، درستگی اور کی بورڈ سے واقفیت کے لیے مفید باتیں۔</p>
            </div>
            <div className="up-guides-grid">
              {guides.map(({ title, text }, index) => <article className="up-guide-card" key={title} lang="ur" dir="rtl"><span className="up-guide-number">{String(index + 1).padStart(2, '0')}</span><h3>{title}</h3><p>{text}</p></article>)}
            </div>
          </section>

          <section className="up-faq" aria-labelledby="up-faq-title">
            <div className="up-faq-heading"><span lang="ur" dir="rtl"><Clock3 size={17} /> عام سوالات</span><h2 id="up-faq-title" lang="ur" dir="rtl">اردو ٹائپنگ پریکٹس کے بارے میں سوالات</h2><p lang="ur" dir="rtl">مشق شروع کرنے اور اسے جاری رکھنے کے لیے مختصر جواب۔</p></div>
            <div className="up-faq-grid" lang="ur" dir="rtl">
              {faqs.map(({ question, answer }) => <details className="up-faq-item" key={question}><summary>{question}<ChevronDown size={18} /></summary><p>{answer}</p></details>)}
            </div>
          </section>

          <section className="up-related" aria-labelledby="up-related-title">
            <div className="up-related-heading">
              <span lang="ur" dir="rtl">اپنی مہارت کو آگے بڑھائیں</span>
              <h2 id="up-related-title">Explore More on Typeoye</h2>
              <p>Explore more tools and resources to improve your Urdu typing skills.</p>
            </div>
            <div className="up-related-grid">
              {relatedPages.map(({ title, description, to, icon: Icon }, index) => (
                <Link className={`up-related-card up-related-card-${index + 1}`} to={to} key={to} title={title}>
                  <span className="up-related-icon" aria-hidden="true"><Icon size={22} strokeWidth={1.9} /></span>
                  <span className="up-related-copy">
                    <strong>{title}</strong>
                    <span lang="ur" dir="rtl">{description}</span>
                  </span>
                  <span className="up-related-action" lang="ur" dir="rtl"><span>مزید دیکھیں</span><ArrowRight className="up-related-arrow" size={16} aria-hidden="true" /></span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </PageWrapper>
  );
}
