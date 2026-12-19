import { useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  Heart,
  Info,
  MessageSquare,
  PlaySquare,
  Send,
} from 'lucide-react';
import { FAQ_ITEMS, LINKS, SUPPORT_TOPICS } from '../data/catalog';
import { SmoothReveal } from './SmoothReveal';

interface SupportPageProps {
  onNotify: (msg: string) => void;
}

export function SupportPage({ onNotify }: SupportPageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copied, setCopied] = useState(false);

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(LINKS.rubikaStoreId);
      setCopied(true);
      onNotify(`آیدی پشتیبانی کپی شد: ${LINKS.rubikaStoreId}`);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify(`آیدی پشتیبانی: ${LINKS.rubikaStoreId}`);
    }
  };

  return (
    <section className="relative z-10 px-4 pt-10 pb-20 sm:px-6">
      <div className="mx-auto max-w-[1060px]">
        <div className="mx-auto max-w-[650px] text-center">
          <span className="inline-flex items-center gap-2 rounded-lg border border-violet-300/20 bg-violet-500/10 px-3 py-1 text-[12.5px] font-bold text-violet-200">
            پشتیبانی معین کلاینت
          </span>
          <h1 className="mt-4 text-[clamp(2rem,3.6vw,3rem)] font-black text-white">
            همراه شما در <span className="nex-grad-text">تمامی مراحل</span>
          </h1>
          <p className="mt-3 text-[15px] leading-8 text-[#b9b0da]">
            برای دریافت راهنمایی نصب، سفارش کازمتیک، گزارش مشکل یا همکاری و پارتنری از راه‌های ارتباطی رسمی استفاده کنید.
          </p>
        </div>

        {/* Contact cards */}
        <SmoothReveal delay={60}>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <div className="nex-glass-card rounded-2xl p-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-500/12 text-cyan-300">
              <Send className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-[18px] font-extrabold text-white">پشتیبانی در روبیکا</h2>
            <p className="mt-2 text-[13.5px] leading-7 text-[#b9b0da]">
              پاسخ‌گویی برای خرید و سفارش کازمتیک‌ها از طریق آیدی رسمی فروشگاه:
            </p>
            <div className="mt-4 flex items-center gap-2">
              <a
                href={LINKS.rubikaStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="nex-glow-btn flex h-10 flex-1 items-center justify-center rounded-xl text-[13px] font-bold"
              >
                شروع گفتگو
              </a>
              <button
                type="button"
                onClick={copyId}
                aria-label="کپی آیدی روبیکا"
                className="nex-outline-btn flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="nex-glass-card rounded-2xl p-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-violet-300/25 bg-violet-500/15 text-violet-300">
              <PlaySquare className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-[18px] font-extrabold text-white">کانال آپارات</h2>
            <p className="mt-2 text-[13.5px] leading-7 text-[#b9b0da]">
              ویدیوهای آموزشی، معرفی قابلیت‌های جدید و اخبار به‌روزرسانی‌های Moein Client.
            </p>
            <a
              href={LINKS.aparat}
              target="_blank"
              rel="noopener noreferrer"
              className="nex-outline-btn mt-4 flex h-10 items-center justify-center rounded-xl text-[13px] font-bold"
            >
              مشاهده کانال آپارات
            </a>
          </div>

          <div className="nex-glass-card rounded-2xl p-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-rose-400/25 bg-rose-500/12 text-rose-300">
              <Heart className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-[18px] font-extrabold text-white">حمایت از پروژه</h2>
            <p className="mt-2 text-[13.5px] leading-7 text-[#b9b0da]">
              با حمایت مالی در دارمت می‌توانید به توسعه و پایداری سرورهای معین کمک کنید.
            </p>
            <a
              href={LINKS.daramet}
              target="_blank"
              rel="noopener noreferrer"
              className="nex-outline-btn mt-4 flex h-10 items-center justify-center rounded-xl text-[13px] font-bold"
            >
              حمایت در دارمت
            </a>
          </div>
        </div>
        </SmoothReveal>

        {/* Honest ticket system notice */}
        <SmoothReveal delay={120}>
        <div className="nex-glass mt-8 rounded-3xl p-6 sm:p-8">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/25 bg-amber-500/12 text-amber-300">
              <MessageSquare className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-[19px] font-black text-white">سیستم تیکت‌گذاری</h2>
              <p className="mt-2 text-[14px] leading-8 text-[#c7bfe8]">
                ارسال و پیگیری تیکت‌های داخل سایت نیازمند اتصال به سرور و حساب کاربری معین کلاینت است. در این نسخه نمایشی از ارسال جعلی پیام جلوگیری شده و موضوعات قابل پیگیری از طریق روبیکا به این شرح است:
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {SUPPORT_TOPICS.map((topic) => (
                  <span
                    key={topic.id}
                    className="rounded-lg border border-violet-300/18 bg-violet-950/45 px-3 py-1.5 text-[12.5px] font-bold text-violet-100"
                  >
                    {topic.label}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-2 text-[12.5px] text-[#9e95c7]">
                <Info className="h-4 w-4 text-cyan-300" />
                <span>
                  کانال رسمی اطلاع‌رسانی روبیکا: <span className="ltr text-cyan-300">@irmrnexa</span>
                </span>
              </div>
            </div>
          </div>
        </div>
        </SmoothReveal>

        {/* FAQ */}
        <SmoothReveal delay={140} className="mt-12">
          <h2 className="text-center text-[24px] font-black text-white">
            سؤالات پرتکرار
          </h2>
          <div className="mt-6 space-y-3">
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.question} className="nex-glass overflow-hidden rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-right"
                  >
                    <span className="text-[15.5px] font-bold text-white">{faq.question}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-violet-300 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-cyan-300' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-violet-300/10 px-5 py-4 text-[14px] leading-8 text-[#c7bfe8]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </SmoothReveal>
      </div>
    </section>
  );
}
