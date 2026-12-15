import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { StarMark } from "@/components/logo"
import { LanguageSwitcher } from "@/components/language-switcher"
import { getI18n } from "@/lib/i18n"
import { Turnstile } from "@/components/turnstile"
import { HONEYPOT_FIELD, STAMP_FIELD, formStamp } from "@/lib/antibot"
import { signIn, signUp } from "./actions"
import { PasswordFields } from "./password-fields"

type SearchParams = Promise<{
  mode?: string
  type?: string
  error?: string
  message?: string
}>

function loginHref(signup: boolean, dj: boolean) {
  const params = new URLSearchParams()
  if (signup) params.set("mode", "signup")
  if (dj) params.set("type", "dj")
  const query = params.toString()
  return query ? `/login?${query}` : "/login"
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const { mode, type, error, message } = await searchParams

  // Al ingelogd? Dan niet de loginpagina tonen maar doorsturen naar het eigen
  // startscherm. Vangt ook direct bezoek aan /login (bijv. uit een oude link)
  // zodat je nooit opnieuw hoeft in te loggen terwijl je al bent ingelogd.
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle()
    const role = profile?.role
    redirect(role === "artist" || role === "both" ? "/dashboard" : "/discover")
  }

  const isSignup = mode === "signup"
  const isDj = type === "dj"
  const role = isDj ? "artist" : "booker"

  const { locale, t } = await getI18n()
  const a = t.auth

  // Botfilter. Het tijdstip wordt ondertekend zodat een bot er niet zelf een
  // kan verzinnen; het vakje van Turnstile verschijnt alleen als de sleutel is
  // ingesteld, zodat het formulier blijft werken zonder Cloudflare.
  const stamp = isSignup ? formStamp() : ""
  const turnstileKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""

  const title = isSignup
    ? isDj
      ? a.signupDjTitle
      : a.signupTitle
    : a.loginTitle
  const subtitle = isSignup
    ? isDj
      ? a.signupDjSubtitle
      : a.signupSubtitle
    : isDj
      ? a.loginDjSubtitle
      : a.loginSubtitle

  // Hero-kop in twee kleuren: alles behalve het laatste woord in de tekstkleur,
  // het laatste woord in merk-oranje met een punt - zelfde ritme als de site.
  const titleWords = title.trim().split(" ")
  const titleTail = titleWords[titleWords.length - 1]
  const titleHead = titleWords.slice(0, -1).join(" ")

  const errorMap: Record<string, string> = {
    signin: a.errSignin,
    signup: a.errSignup,
    "password-mismatch": a.errPasswordMismatch,
    "password-short": a.errPasswordShort,
    terms: a.errTerms,
    "too-many": a.errTooMany,
    "use-organiser": a.errUseOrganiser,
    "use-dj": a.errUseDj,
    captcha: a.errCaptcha,
    retry: a.errRetry,
  }
  const errorMsg = error ? (errorMap[error] ?? a.errGeneric) : null

  return (
    <main className="relative flex flex-1 flex-col overflow-hidden">
      <div className="auth-glow-a" />
      <div className="auth-glow-b" />
      <div className="auth-rings" />
      <div className="auth-grain" />
      <div className="safe-py relative z-10 mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-6">
        <div className="mb-7 flex items-center justify-between">
          <Link
            href="/"
            aria-label="MyGigs"
            className="inline-flex items-center gap-2"
          >
            <StarMark className="h-7 w-7 text-foreground" />
            <span className="font-display text-lg font-extrabold tracking-tight">
              My<span className="text-brand">Gigs</span>
            </span>
          </Link>
          <LanguageSwitcher locale={locale} />
        </div>
        <div className="mb-7">
          <h1 className="font-display text-[34px] font-extrabold leading-[1.02] tracking-tight sm:text-[40px]">
            {titleHead && <>{titleHead} </>}
            <span className="text-brand">{titleTail}.</span>
          </h1>
          <p className="mt-3 font-display text-sm font-bold tracking-tight text-brand">
            Be the star you want to be.
          </p>
          <p className="mt-3 max-w-[300px] text-[15px] leading-relaxed text-muted">
            {subtitle}
          </p>
        </div>

        {/* Tabs: duidelijke scheiding tussen consument en DJ. */}
        <div className="mb-5 grid grid-cols-2 gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1.5 text-sm font-semibold">
          <Link
            href={loginHref(isSignup, false)}
            className={`rounded-full px-4 py-2.5 text-center transition ${
              !isDj
                ? "auth-tab-on text-black"
                : "text-muted hover:text-foreground"
            }`}
          >
            {a.tabOrganiser}
          </Link>
          <Link
            href={loginHref(isSignup, true)}
            className={`rounded-full px-4 py-2.5 text-center transition ${
              isDj ? "auth-tab-on text-black" : "text-muted hover:text-foreground"
            }`}
          >
            {a.tabDj}
          </Link>
        </div>

        {message === "check-email" && (
          <div className="mb-4 rounded-xl border border-brand/40 bg-brand/10 px-4 py-3 text-sm">
            {a.checkEmail}
          </div>
        )}
        {errorMsg && (
          <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {errorMsg}
          </div>
        )}

        <form
          action={isSignup ? signUp : signIn}
          className="auth-card flex flex-col gap-4 rounded-[26px] p-6"
        >
          {/* De gekozen tab bepaalt de rol, geen losse rolkeuze meer. */}
          <input type="hidden" name="role" value={role} />
          {isSignup && (
            <>
              {/* Botfilter. Het eerste veld staat buiten het scherm en is voor
                  een mens onzichtbaar: wie het invult is geen mens. Het tweede
                  is een ondertekend tijdstip, waarmee de server ziet of er echt
                  is getypt. */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[-9999px] h-0 w-0 overflow-hidden"
              >
                <label>
                  Referentie
                  <input
                    name={HONEYPOT_FIELD}
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    defaultValue=""
                  />
                </label>
              </div>
              <input type="hidden" name={STAMP_FIELD} value={stamp} />
              <Field label={isDj ? a.nameLabelDj : a.nameLabel}>
                <input
                  name="full_name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder={isDj ? a.namePlaceholderDj : a.namePlaceholder}
                  className="input"
                />
              </Field>
              {!isDj && (
                <>
                  <Field label={a.genderLabel}>
                    <select name="gender" defaultValue="" className="input">
                      <option value="">{a.genderChoose}</option>
                      <option value="man">{a.genderMan}</option>
                      <option value="vrouw">{a.genderVrouw}</option>
                      <option value="anders">{a.genderAnders}</option>
                    </select>
                  </Field>
                  <Field label={a.phoneLabel}>
                    <input
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="06 12345678"
                      className="input"
                    />
                  </Field>
                  <p className="-mt-1 text-xs text-muted">{a.phoneNote}</p>
                </>
              )}
            </>
          )}
          <Field label={a.emailLabel}>
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder={a.emailPlaceholder}
              className="input"
            />
          </Field>
          <PasswordFields
            isSignup={isSignup}
            labels={{
              password: a.passwordLabel,
              repeat: a.passwordRepeatLabel,
              mismatch: a.passwordMismatch,
              show: a.showPassword,
              hide: a.hidePassword,
            }}
          />
          {!isSignup && (
            <Link
              href="/wachtwoord-vergeten"
              className="-mt-1 self-end text-xs text-muted transition hover:text-foreground"
            >
              {a.forgotPassword}
            </Link>
          )}
          {isSignup && (
            <label className="flex items-start gap-2.5 text-sm text-muted">
              <input
                name="accept_terms"
                type="checkbox"
                required
                value="yes"
                className="mt-0.5 h-4 w-4 flex-none accent-brand"
              />
              <span>
                {a.termsPre}
                <Link
                  href="/voorwaarden"
                  target="_blank"
                  className="font-medium text-brand hover:underline"
                >
                  {a.termsLink}
                </Link>
                {a.termsMid}
                <Link
                  href="/privacy"
                  target="_blank"
                  className="font-medium text-brand hover:underline"
                >
                  {a.privacyLink}
                </Link>
                .
              </span>
            </label>
          )}
          {isSignup && turnstileKey && (
            <Turnstile siteKey={turnstileKey} action="signup" />
          )}
          <button
            type="submit"
            className="auth-cta mt-2 rounded-full px-6 py-3.5 font-semibold text-black transition hover:brightness-105"
          >
            {isSignup ? a.submitSignup : a.submitLogin}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          {isSignup ? (
            <>
              {a.haveAccount}
              <Link
                href={loginHref(false, isDj)}
                className="font-medium text-brand"
              >
                {a.loginLink}
              </Link>
            </>
          ) : (
            <>
              {a.noAccount}
              <Link
                href={loginHref(true, isDj)}
                className="font-medium text-brand"
              >
                {a.signupLink}
              </Link>
            </>
          )}
        </p>
      </div>
    </main>
  )
}

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium">{label}</span>
      {children}
    </label>
  )
}
