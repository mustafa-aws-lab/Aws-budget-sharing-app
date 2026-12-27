"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, Play, Moon, Sun, ReceiptText, UsersRound, ListChecks } from "lucide-react";
import { LoginForm } from "./login-form";
import { LiveDemo } from "./live-demo";
import { googleSignIn } from "../actions/auth";
import "@fontsource-variable/manrope";
import "@fontsource-variable/noto-sans-arabic";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "./landing.css";

export function LandingPreview({ google }: { google: boolean }) {
  const [existing, setExisting] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("existing"))
      requestAnimationFrame(() => setExisting(true));
  }, []);
  const [dark, setDark] = useState(false);
  const [urdu, setUrdu] = useState(false);
  const t = (en: string, ur: string) => (urdu ? ur : en);
  const steps = [
    [
      UsersRound,
      t("Invite your people", "ساتھیوں کو بلائیں"),
      t(
        "Create a household and share your six-character invite code.",
        "گھر بنائیں اور چھ حروف کا دعوتی کوڈ شیئر کریں۔",
      ),
    ],
    [
      ReceiptText,
      t("Split the costs", "خرچے بانٹیں"),
      t(
        "Choose who shared each bill, attach a receipt and see who owes what.",
        "بل بانٹیں، رسید لگائیں اور ہر شخص کا حصہ دیکھیں۔",
      ),
    ],
    [
      ListChecks,
      t("Share the routine", "کام بانٹیں"),
      t(
        "Assign weekly chores and rotate the next turn when a task is done.",
        "ہفتہ وار کام مقرر کریں اور ہر کام کے بعد باری بدلیں۔",
      ),
    ],
  ] as const;
  return (
    <main
      className="landing"
      data-theme={dark ? "dark" : "light"}
      lang={urdu ? "ur" : "en"}
      dir={urdu ? "rtl" : "ltr"}
    >
      <section className="landing-hero" id="sign-in">
        <div className="landing-photo">
          <Image
            src="/illustrations/cozy-home.webp"
            alt=""
            fill
            sizes="100vw"
            loading="eager"
            fetchPriority="high"
            className="object-cover object-[65%_50%]"
          />
        </div>
        <header className="landing-nav">
          <a className="wordmark" href="#sign-in" dir="ltr">
            <Image src="/homefolio.svg" width={39} height={39} unoptimized alt="" />
            HOMEFOLIO
          </a>
          <nav className="hidden items-center gap-8 text-sm font-semibold lg:flex">
            <a href="#demo">{t("Live demo", "ڈیمو")}</a>
            <a href="#features">{t("How it works", "طریقہ کار")}</a>
            <a href="#help">{t("Help", "مدد")}</a>
          </nav>
          <div className="flex items-center gap-3">
            <button type="button" className="language" onClick={() => setUrdu(!urdu)}>
              {t("اردو", "English")}
            </button>
            <button
              type="button"
              aria-label={dark ? "Light mode" : "Dark mode"}
              className="theme-toggle"
              onClick={() => setDark(!dark)}
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <Link href="/register" className="nav-register hidden sm:inline-flex">
              {t("Get started", "شروع کریں")} <ArrowRight size={16} />
            </Link>
          </div>
        </header>
        <div className="landing-center">
          <div className="landing-copy">
            <div className="eyebrow">{t("Shared household management", "گھر کا مشترکہ انتظام")}</div>
            <h1>
              <span>{t("Life together,", "مل جل کر،")}</span> <em>{t("beautifully", "خوبصورتی سے")}</em>{" "}
              <span>{t("organized.", "منظم زندگی۔")}</span>
            </h1>
            <p>
              {t(
                "Share expenses, settle up and take turns with chores. One place for everyone under your roof.",
                "مشترکہ اخراجات، حساب اور گھریلو کام، سب ایک جگہ۔",
              )}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#demo"
                className="gold-button"
                onPointerMove={(event) => {
                  if (event.pointerType !== "mouse") return;
                  const button = event.currentTarget;
                  const rect = button.getBoundingClientRect();
                  button.style.setProperty(
                    "--move-x",
                    ((event.clientX - rect.left) / rect.width - 0.5) * 9 + "px",
                  );
                  button.style.setProperty(
                    "--move-y",
                    ((event.clientY - rect.top) / rect.height - 0.5) * 6 + "px",
                  );
                }}
                onPointerLeave={(event) => {
                  event.currentTarget.style.removeProperty("--move-x");
                  event.currentTarget.style.removeProperty("--move-y");
                }}
              >
                <Play size={15} fill="currentColor" />
                {t("Try live demo", "ڈیمو آزمائیں")}
              </a>
              <a className="mobile-sign" href="#login-form">
                {t("Sign in", "لاگ اِن")} <ArrowDown size={15} />
              </a>
              <span className="desktop-note">{t("No account needed", "اکاؤنٹ کی ضرورت نہیں")}</span>
            </div>
          </div>
          <div id="login-form" className="glass-form">
            <h2>{t("Welcome back", "خوش آمدید")}</h2>
            <p>{t("Sign in to your household.", "اپنے گھر میں لاگ اِن کریں۔")}</p>
            {existing && (
              <p role="alert">This email has a password account. Sign in with its password or reset it.</p>
            )}
            <LoginForm urdu={urdu} />
            {google && (
              <form action={googleSignIn}>
                <button className="google-button">{t("Continue with Google", "گوگل سے لاگ اِن کریں")}</button>
              </form>
            )}
            <div className="join-link">
              {t("New to Homefolio?", "نئے صارف ہیں؟")}{" "}
              <Link href="/register">{t("Create an account", "اکاؤنٹ بنائیں")}</Link>
            </div>
          </div>
        </div>
        <a href="#demo" className="explore-link">
          <ArrowDown size={15} />
          {t("Explore Homefolio", "مزید دیکھیں")}
        </a>
      </section>
      <LiveDemo urdu={urdu} />
      <section className="tour-block" id="features">
        <div className="tour-title">
          <p>{t("How it works", "طریقہ کار")}</p>
          <h2>{t("From housemates to teammates.", "ایک گھر، ایک ٹیم۔")}</h2>
        </div>
        <div className="feature-list">
          {steps.map(([Icon, title, description], i) => (
            <article key={i}>
              <Icon size={26} />
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="tour-block" id="help">
        <div className="tour-title">
          <h2>{t("A few things to know.", "اہم معلومات")}</h2>
        </div>
        {[
          [
            t("How do I join an existing home?", "گھر میں کیسے شامل ہوں؟"),
            t(
              "Create an account, choose Join household and enter the six-character code from a member.",
              "اکاؤنٹ بنائیں، گھر میں شمولیت منتخب کریں اور چھ حروف کا کوڈ درج کریں۔",
            ),
          ],
          [
            t("Who can view receipts?", "رسید کون دیکھ سکتا ہے؟"),
            t(
              "Receipt photos are shared with your household members. Use sample information only in the public demo.",
              "رسید گھر کے ممبران دیکھ سکتے ہیں۔ ڈیمو میں صرف فرضی معلومات استعمال کریں۔",
            ),
          ],
          [
            t("What if I forget my password?", "پاس ورڈ بھول گئے؟"),
            t(
              "Choose Forgot password on the sign-in form. The email link expires after 30 minutes.",
              "لاگ اِن فارم پر پاس ورڈ کی بازیابی منتخب کریں۔ لنک ۳۰ منٹ تک کارآمد ہے۔",
            ),
          ],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
      <div className="tour-end">
        <Image src="/illustrations/garden-home.webp" alt="" fill sizes="100vw" className="object-cover" />
        <h2>{t("Make it your home.", "اپنا گھر بنائیں۔")}</h2>
        <Link href="/register" className="gold-button">
          {t("Create your household", "گھر بنائیں")} <ArrowRight size={17} />
        </Link>
      </div>
      <footer>
        <span>© Homefolio</span>
        <a href="#help">{t("Privacy & help", "رازداری اور مدد")}</a>
        <a href="#sign-in">{t("Back to sign in", "لاگ اِن")}</a>
      </footer>
    </main>
  );
}
