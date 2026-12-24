'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { AtSign, CheckCircle2, Loader2, MessageSquareText, Send, TriangleAlert } from 'lucide-react';
import { toast } from 'sonner';
import { CONTACT_TOPICS } from '@/lib/commerce/validate';
import type { ApiResult, ContactMessage } from '@/lib/commerce/types';

type FormState = {
  name: string;
  email: string;
  topic: string;
  message: string;
};

type FieldKey = keyof FormState;
type Errors = Partial<Record<FieldKey | 'form', string>>;

const INITIAL: FormState = {
  name: '',
  email: '',
  topic: CONTACT_TOPICS[0],
  message: '',
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MESSAGE_MAX = 3000;
const MESSAGE_MIN = 15;

function validate(form: FormState): Errors {
  const errors: Errors = {};
  if (form.name.trim().length < 2) errors.name = 'Укажите имя — минимум 2 символа.';
  if (!EMAIL_RE.test(form.email.trim())) errors.email = 'Проверьте адрес электронной почты.';
  if (form.topic.trim().length < 2) errors.topic = 'Выберите тему обращения.';
  if (form.message.trim().length < MESSAGE_MIN) {
    errors.message = `Опишите вопрос подробнее — минимум ${MESSAGE_MIN} символов.`;
  }
  return errors;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="field-error" role="alert">
      {message}
    </p>
  );
}

export function ContactForm() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState<ContactMessage | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const set = <K extends FieldKey>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key] || errors.form) {
      setErrors((prev) => ({ ...prev, [key]: undefined, form: undefined }));
    }
  };

  const focusFirstInvalid = (nextErrors: Errors) => {
    const order: FieldKey[] = ['name', 'email', 'topic', 'message'];
    const first = order.find((key) => nextErrors[key]);
    if (!first || !formRef.current) return;
    const el = formRef.current.elements.namedItem(first);
    if (el instanceof HTMLElement) el.focus();
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = validate(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      focusFirstInvalid(nextErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          topic: form.topic,
          message: form.message.trim(),
        }),
      });
      const payload = (await response.json().catch(() => null)) as ApiResult<{ message: ContactMessage }> | null;

      if (!response.ok || !payload || !payload.ok) {
        if (payload && !payload.ok && payload.fields) {
          const next = { ...payload.fields } as Errors;
          if (response.status === 429) {
            next.form = 'Слишком много сообщений подряд. Подождите несколько минут и попробуйте снова.';
          } else if (!Object.keys(next).some((key) => ['name', 'email', 'topic', 'message'].includes(key))) {
            next.form = payload.error || 'Проверьте поля формы.';
          }
          setErrors(next);
          focusFirstInvalid(next);
        } else {
          setErrors({
            form:
              payload && !payload.ok
                ? payload.error
                : 'Не удалось отправить сообщение. Проверьте соединение и попробуйте ещё раз.',
          });
        }
        return;
      }

      setSent(payload.data.message);
      setForm(INITIAL);
      toast.success('Сообщение отправлено', {
        description: `Номер обращения: ${payload.data.message.id}`,
      });
    } catch {
      setErrors({
        form: 'Сервер не ответил. Проверьте соединение и попробуйте отправить сообщение ещё раз.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div
        className="relative overflow-hidden rounded-[28px] border border-mint-deep/25 bg-white p-6 sm:p-8"
        role="status"
        aria-live="polite"
      >
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-mint/45 text-[#155446]">
          <CheckCircle2 size={22} aria-hidden="true" />
        </span>
        <p className="eyebrow mt-6 text-ink/45">Сообщение принято</p>
        <h3 className="display-3 mt-3 text-ink">Спасибо, {sent.name}! Обращение сохранено</h3>
        <p className="mt-3 max-w-[55ch] text-[14.5px] leading-relaxed text-ink/62">
          В демо-режиме сообщение записано в файл <span className="mono text-[13px] text-ink">.data/messages.json</span>{' '}
          на сервере проекта. Реальной почтовой рассылки и ответа от вымышленной редакции не будет — это честное
          ограничение демо.
        </p>

        <dl className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-ink/8 bg-ink/8 sm:grid-cols-3">
          <div className="bg-paper/70 p-4">
            <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink/45">Номер обращения</dt>
            <dd className="mono mt-1.5 break-all text-[12.5px] font-semibold text-ink">{sent.id}</dd>
          </div>
          <div className="bg-paper/70 p-4">
            <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink/45">Тема</dt>
            <dd className="mt-1.5 text-[13px] font-semibold text-ink">{sent.topic}</dd>
          </div>
          <div className="bg-paper/70 p-4">
            <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink/45">Почта для ответа</dt>
            <dd className="mt-1.5 break-all text-[13px] font-semibold text-ink">{sent.email}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setSent(null);
              setErrors({});
            }}
          >
            <MessageSquareText size={16} aria-hidden="true" /> Написать ещё одно сообщение
          </button>
          <Link href="/journal" className="btn btn-ghost-ink">
            Почитать журнал
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={submit}
      noValidate
      className="rounded-[28px] border border-ink/8 bg-white p-5 sm:p-7"
      aria-label="Форма обратной связи"
    >
      <p className="eyebrow text-ink/45">Форма обратной связи</p>
      <h2 className="display-3 mt-3 text-ink">Расскажите, что нужно поправить или объяснить</h2>
      <p className="mt-3 max-w-[58ch] text-[14px] leading-relaxed text-ink/58">
        Поля со звёздочкой обязательны. Сообщение проверит сервер и сохранит в демо-хранилище проекта — без отправки
        реальной почты.
      </p>

      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="contact-website">Не заполняйте это поле</label>
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="field-label">
            Имя <span className="text-signal">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            autoComplete="name"
            maxLength={80}
            placeholder="Как к вам обращаться"
            aria-required="true"
            aria-invalid={errors.name ? 'true' : undefined}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
            className="field"
          />
          <FieldError id="contact-name-error" message={errors.name} />
        </div>

        <div>
          <label htmlFor="contact-email" className="field-label">
            Электронная почта <span className="text-signal">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            inputMode="email"
            value={form.email}
            onChange={(e) => set('email', e.target.value)}
            autoComplete="email"
            maxLength={120}
            placeholder="you@example.com"
            aria-required="true"
            aria-invalid={errors.email ? 'true' : undefined}
            aria-describedby={errors.email ? 'contact-email-error' : 'contact-email-hint'}
            className="field"
          />
          {errors.email ? (
            <FieldError id="contact-email-error" message={errors.email} />
          ) : (
            <p id="contact-email-hint" className="mt-1.5 text-[12px] text-ink/45">
              Используется только как контакт для ответа в демо-сценарии.
            </p>
          )}
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="contact-topic" className="field-label">
          Тема обращения <span className="text-signal">*</span>
        </label>
        <select
          id="contact-topic"
          name="topic"
          value={form.topic}
          onChange={(e) => set('topic', e.target.value)}
          aria-required="true"
          aria-invalid={errors.topic ? 'true' : undefined}
          aria-describedby={errors.topic ? 'contact-topic-error' : undefined}
          className="field appearance-none bg-[length:16px] bg-[right_14px_center] bg-no-repeat pr-10"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%232a3a35' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='m6 9 6 6 6-6'/></svg>\")",
          }}
        >
          {CONTACT_TOPICS.map((topic) => (
            <option key={topic} value={topic}>
              {topic}
            </option>
          ))}
        </select>
        <FieldError id="contact-topic-error" message={errors.topic} />
      </div>

      <div className="mt-4">
        <label htmlFor="contact-message" className="field-label">
          Сообщение <span className="text-signal">*</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          value={form.message}
          onChange={(e) => set('message', e.target.value)}
          rows={6}
          maxLength={MESSAGE_MAX}
          placeholder="Опишите вопрос: что вы делали, что ожидали увидеть и что произошло. Для ошибки на сайте пригодится адрес страницы."
          aria-required="true"
          aria-invalid={errors.message ? 'true' : undefined}
          aria-describedby={errors.message ? 'contact-message-error' : 'contact-message-hint'}
          className="field min-h-[150px] resize-y"
        />
        <div className="mt-1.5 flex items-start justify-between gap-3">
          {errors.message ? (
            <p id="contact-message-error" className="field-error mt-0" role="alert">
              {errors.message}
            </p>
          ) : (
            <p id="contact-message-hint" className="text-[12px] text-ink/45">
              Минимум {MESSAGE_MIN} символов. Не указывайте паспортные данные, адреса и другую личную информацию.
            </p>
          )}
          <span className="mono shrink-0 text-[11px] text-ink/40">
            {form.message.length}/{MESSAGE_MAX}
          </span>
        </div>
      </div>

      {errors.form ? (
        <div
          className="mt-5 flex items-start gap-3 rounded-2xl border border-signal/30 bg-signal/[0.07] px-4 py-3.5 text-[13.5px] leading-relaxed text-ink"
          role="alert"
        >
          <TriangleAlert size={17} className="mt-0.5 shrink-0 text-signal-dark" aria-hidden="true" />
          <span>{errors.form}</span>
        </div>
      ) : null}

      <div className="mt-6 flex flex-col gap-4 border-t border-ink/8 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-2 text-[12px] leading-relaxed text-ink/48">
          <AtSign size={14} className="mt-0.5 shrink-0 text-ink/40" aria-hidden="true" />
          Отправляя форму, вы понимаете, что это демонстрационный проект и сообщение не уйдёт реальному адресату.
        </p>
        <button type="submit" disabled={submitting} className="btn btn-primary shrink-0">
          {submitting ? (
            <>
              <Loader2 size={16} className="animate-spin" aria-hidden="true" /> Отправляем…
            </>
          ) : (
            <>
              Отправить сообщение <Send size={15} aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
