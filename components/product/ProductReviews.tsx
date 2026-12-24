'use client';

import { useMemo, useState } from 'react';
import { Info, MessageSquareText, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { formatDate } from '@/lib/format';
import { useShopStore } from '@/lib/store/shop-store';
import { StarRating } from '@/components/ui/StarRating';
import { REVIEW_DISCLAIMER } from '@/lib/data/helpers';

/**
 * Отзывы хранятся только в localStorage покупателя.
 * Мы не генерируем «средние рейтинги», «отзывы покупателей» и прочую социальную доказательность.
 */
export function ProductReviews({ productSlug, productName }: { productSlug: string; productName: string }) {
  const hydrated = useShopStore((s) => s.hydrated);
  const allReviews = useShopStore((s) => s.reviews);
  const addReview = useShopStore((s) => s.addReview);
  const removeReview = useShopStore((s) => s.removeReview);

  const reviews = useMemo(
    () => allReviews.filter((r) => r.productSlug === productSlug),
    [allReviews, productSlug],
  );
  const average = reviews.length
    ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10) / 10
    : 0;

  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [errors, setErrors] = useState<{ author?: string; text?: string }>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};
    if (author.trim().length < 2) nextErrors.author = 'Укажите имя или ник — хотя бы 2 символа.';
    if (text.trim().length < 20) nextErrors.text = 'Расскажите подробнее: минимум 20 символов.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    addReview({ productSlug, author, rating, text });
    setAuthor('');
    setRating(5);
    setText('');
    toast.success('Отзыв сохранён в вашем браузере', {
      description: 'Он виден только на этом устройстве и не отправляется на сервер.',
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-[20px] tracking-[-0.035em] text-ink">Ваши отзывы</h3>
          {hydrated && reviews.length > 0 && (
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-ink/70 ring-1 ring-ink/8">
              <StarRating value={Math.round(average)} size={13} />
              <span className="mono">{average.toFixed(1)}</span> · {reviews.length} на этом устройстве
            </span>
          )}
        </div>

        <div className="mt-4 flex gap-3 rounded-2xl border border-ink/10 bg-white p-4 text-[13.5px] leading-relaxed text-ink/65">
          <Info size={17} className="mt-0.5 shrink-0 text-signal-dark" aria-hidden="true" />
          <p>
            {REVIEW_DISCLAIMER} Мы не публикуем выдуманные отзывы, рейтинги и «проверенные покупки»: здесь нет
            рецензий других людей, только ваши собственные заметки.
          </p>
        </div>

        {!hydrated ? (
          <div className="mt-5 space-y-3" aria-hidden="true">
            <div className="skeleton h-20 rounded-2xl" />
            <div className="skeleton h-20 rounded-2xl" />
          </div>
        ) : reviews.length === 0 ? (
          <div className="mt-5 flex flex-col items-center rounded-[24px] border border-dashed border-ink/15 px-6 py-10 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-ink/5 text-ink/55">
              <MessageSquareText size={20} aria-hidden="true" />
            </span>
            <p className="mt-4 font-display text-[17px] tracking-[-0.03em] text-ink">Записей пока нет</p>
            <p className="mt-1.5 max-w-[380px] text-[13.5px] leading-relaxed text-ink/55">
              Если вы уже пользовались снастью из демо-каталога или хотите сохранить заметку о ней — оставьте
              первый отзыв в форме справа.
            </p>
          </div>
        ) : (
          <ul className="mt-5 space-y-3">
            {reviews.map((r) => (
              <li key={r.id} className="rounded-[20px] border border-ink/8 bg-white p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-[14px] font-bold text-ink">{r.author}</p>
                    <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/42">
                      {formatDate(r.createdAt)} · локальная запись
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StarRating value={r.rating} size={14} />
                    <button
                      type="button"
                      onClick={() => {
                        removeReview(r.id);
                        toast('Отзыв удалён', { description: 'Запись удалена из вашего браузера.' });
                      }}
                      aria-label={`Удалить отзыв от ${r.author}`}
                      className="grid h-8 w-8 place-items-center rounded-full text-ink/40 transition-colors hover:bg-signal/10 hover:text-signal-dark"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-line text-[14px] leading-relaxed text-ink/72">{r.text}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <form onSubmit={submit} noValidate className="h-fit rounded-[26px] border border-ink/8 bg-white p-5 sm:p-6 lg:col-span-5">
        <p className="eyebrow text-ink/45">Черновик отзыва</p>
        <h3 className="mt-3 font-display text-[20px] tracking-[-0.035em] text-ink">Оставить отзыв о {productName}</h3>

        <div className="mt-5">
          <span className="field-label">Оценка</span>
          <StarRating value={rating} onChange={setRating} label="Оценка товара" />
        </div>

        <div className="mt-4">
          <label htmlFor="review-author" className="field-label">
            Имя или ник
          </label>
          <input
            id="review-author"
            name="author"
            value={author}
            onChange={(e) => {
              setAuthor(e.target.value);
              if (errors.author) setErrors((p) => ({ ...p, author: undefined }));
            }}
            maxLength={60}
            autoComplete="nickname"
            placeholder="Например, Иван"
            aria-invalid={errors.author ? 'true' : undefined}
            aria-describedby={errors.author ? 'review-author-error' : undefined}
            className="field"
          />
          {errors.author && (
            <p id="review-author-error" className="field-error">
              {errors.author}
            </p>
          )}
        </div>

        <div className="mt-4">
          <label htmlFor="review-text" className="field-label">
            Отзыв
          </label>
          <textarea
            id="review-text"
            name="text"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (errors.text) setErrors((p) => ({ ...p, text: undefined }));
            }}
            maxLength={1200}
            rows={4}
            placeholder="Что понравилось, в каких условиях использовали, что бы изменили…"
            aria-invalid={errors.text ? 'true' : undefined}
            aria-describedby={errors.text ? 'review-text-error' : 'review-text-hint'}
            className="field"
          />
          <div className="mt-1.5 flex items-start justify-between gap-3">
            {errors.text ? (
              <p id="review-text-error" className="field-error mt-0">
                {errors.text}
              </p>
            ) : (
              <p id="review-text-hint" className="text-[12px] text-ink/45">
                Хранится только в этом браузере. Не указывайте личные данные.
              </p>
            )}
            <span className="mono shrink-0 text-[11px] text-ink/40">{text.length}/1200</span>
          </div>
        </div>

        <button type="submit" className="btn btn-primary mt-5 w-full">
          Сохранить отзыв
        </button>
      </form>
    </div>
  );
}
