"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition, type FormEvent, type ReactNode } from "react";

import { FormNotice } from "@/components/ui/form-notice";
import { CARD_CONDITION_LABELS, CARD_CONDITIONS, type CardCondition } from "@/constants/card-conditions";
import { GAME_CODES, GAME_LABELS, type GameCode } from "@/constants/games";
import {
  CARD_FINISH_LABELS,
  CARD_FINISHES,
  CARD_LANGUAGE_LABELS,
  CARD_LANGUAGES,
  GRADING_COMPANIES,
  PRODUCT_TYPE_LABELS,
  PRODUCT_TYPES,
  type CardFinish,
  type CardLanguage,
  type GradingCompany,
} from "@/constants/products";
import { ROUTES } from "@/constants/routes";
import { useAdminProductActions } from "@/hooks/use-admin-product-actions";
import { formatDate } from "@/lib/format";
import { parseVndInput } from "@/lib/validation";
import type { AdminProductDto, NewListingDto, ProductFormOptionsDto, ProductInfoDto } from "@/models/dto/product.dto";

// Form thông tin sản phẩm. Không có `product`: thêm mới, kèm giá và số lượng đầu kỳ. Có `product`: chỉ sửa thông tin,
// giá và tồn kho sửa ở ListingEditor. Ô hiện ra tùy loại sản phẩm; server kiểm tra lại toàn bộ.

const NEW_SET = "new";
const fieldClass = "min-h-11 w-full border border-rule bg-cell px-3 text-base font-normal";

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-semibold">
      {label}
      {children}
      {hint && <span className="text-xs font-normal text-mute">{hint}</span>}
    </label>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-b border-rule px-4 py-5 sm:px-6">
      <legend className="float-left mb-4 w-full text-lg font-bold">{title}</legend>
      <div className="clear-both grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

/** Đọc các dòng giá; bỏ qua tình trạng để trống cả giá lẫn số lượng. Trả về câu lỗi nếu nhập thiếu. */
function readListings(data: FormData, conditions: Array<CardCondition | null>, graded: boolean): NewListingDto[] | string {
  const listings: NewListingDto[] = [];
  for (const condition of conditions) {
    const text = (name: string) => String(data.get(`${name}-${condition ?? "one"}`) ?? "").trim();
    const where = condition ? ` của ${condition}` : "";
    if (!text("price") && !text("stock") && !text("cost")) continue;
    const priceVnd = parseVndInput(text("price"));
    if (!priceVnd) return `Nhập giá bán${where}, ví dụ 350.000.`;
    const stock = text("stock") ? parseVndInput(text("stock")) : 0;
    if (stock === null) return `Số lượng${where} phải là số nguyên từ 0.`;
    if (graded && stock > 1) return "Mỗi số chứng nhận là một thẻ duy nhất: số lượng tối đa 1. Thẻ khác thì thêm sản phẩm khác.";
    const unitCostVnd = text("cost") ? parseVndInput(text("cost")) : null;
    if (text("cost") && unitCostVnd === null) return `Giá vốn${where} phải là số, ví dụ 250.000.`;
    listings.push({ condition, priceVnd, stock, unitCostVnd });
  }
  return listings.length > 0 ? listings : "Nhập giá bán cho ít nhất một lựa chọn.";
}

export function ProductForm({ options, product }: { options: ProductFormOptionsDto; product?: AdminProductDto }) {
  const actions = useAdminProductActions();
  const router = useRouter();
  const rarityListId = useId();
  const [typeCode, setTypeCode] = useState(product?.typeCode ?? options.types[0]?.code ?? "");
  const [game, setGame] = useState<GameCode>(product?.game ?? GAME_CODES[0]);
  const [setId, setSetId] = useState(product?.setId ? String(product.setId) : "");
  const [notice, setNotice] = useState<{ message: string; tone: "error" | "success" } | null>(null);
  const [pending, startTransition] = useTransition();

  const category = options.types.find((type) => type.code === typeCode)?.category ?? product?.productType ?? "single";
  const isCard = category === "single" || category === "graded";
  const hasSet = category !== "accessory";
  const conditions: Array<CardCondition | null> = category === "single" ? [...CARD_CONDITIONS] : [null];
  // Đang sửa: chỉ đổi được loại trong cùng nhóm (tồn kho, tình trạng phụ thuộc nhóm).
  const types = options.types.filter((type) => !product || type.category === product.productType);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? "").trim();

    const info: ProductInfoDto = {
      typeCode,
      name: text("name"),
      setId: hasSet && setId && setId !== NEW_SET ? Number(setId) : null,
      newSet:
        hasSet && setId === NEW_SET
          ? { game, code: text("setCode"), name: text("setName"), releaseDate: text("releaseDate") || null }
          : null,
      number: isCard ? text("number") : null,
      rarity: isCard ? text("rarity") : null,
      language: (text("language") || "EN") as CardLanguage,
      finish: (text("finish") || "normal") as CardFinish,
      firstEdition: data.has("firstEdition"),
      grade:
        category === "graded"
          ? { company: text("gradeCompany") as GradingCompany, score: text("gradeScore"), certNumber: text("certNumber") }
          : null,
    };

    const listings = product ? [] : readListings(data, conditions, category === "graded");
    if (typeof listings === "string") {
      setNotice({ message: listings, tone: "error" });
      return;
    }

    setNotice(null);
    startTransition(async () => {
      if (product) {
        const result = await actions.updateInfo(product.id, info);
        startTransition(() => {
          setNotice(result.ok ? { message: "Đã lưu thông tin.", tone: "success" } : { message: result.error, tone: "error" });
          if (result.ok) router.refresh();
        });
        return;
      }
      const result = await actions.create({ ...info, listings });
      startTransition(() => {
        if (!result.ok) {
          setNotice({ message: result.error, tone: "error" });
          return;
        }
        // Next giữ trang cũ (ẩn) khi chuyển trang: xóa form để lần thêm sau không còn dữ liệu của sản phẩm này.
        form.reset();
        if (setId === NEW_SET) setSetId("");
        router.push(ROUTES.adminProduct(result.data.id));
      });
    });
  }

  return (
    <form onSubmit={onSubmit}>
      <Section title="Thông tin">
        <Field label="Loại sản phẩm">
          <select value={typeCode} onChange={(event) => setTypeCode(event.target.value)} className={fieldClass}>
            {PRODUCT_TYPES.map((group) => {
              const items = types.filter((type) => type.category === group);
              return (
                items.length > 0 && (
                  <optgroup key={group} label={PRODUCT_TYPE_LABELS[group]}>
                    {items.map((type) => (
                      <option key={type.code} value={type.code}>
                        {type.name}
                      </option>
                    ))}
                  </optgroup>
                )
              );
            })}
          </select>
        </Field>
        <Field label={isCard ? "Tên lá bài" : "Tên sản phẩm"}>
          <input name="name" required maxLength={150} defaultValue={product?.name} autoComplete="off" className={fieldClass} />
        </Field>

        {hasSet && (
          <>
            <Field label="Game">
              <select
                value={game}
                onChange={(event) => {
                  setGame(event.target.value as GameCode);
                  setSetId("");
                }}
                className={fieldClass}
              >
                {GAME_CODES.map((code) => (
                  <option key={code} value={code}>
                    {GAME_LABELS[code]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Set">
              <select required value={setId} onChange={(event) => setSetId(event.target.value)} className={fieldClass}>
                <option value="">Chọn set</option>
                <option value={NEW_SET}>+ Thêm set mới</option>
                {options.sets
                  .filter((set) => set.game === game)
                  .map((set) => (
                    <option key={set.id} value={set.id}>
                      {set.code} · {set.name}
                      {set.releaseDate && ` (${formatDate(set.releaseDate)})`}
                    </option>
                  ))}
              </select>
            </Field>
            {setId === NEW_SET && (
              <>
                <Field label="Mã set mới">
                  <input name="setCode" required maxLength={20} placeholder="SV09" autoComplete="off" className={fieldClass} />
                </Field>
                <Field label="Tên set mới">
                  <input name="setName" required maxLength={150} autoComplete="off" className={fieldClass} />
                </Field>
                <Field label="Ngày phát hành" hint="Ngày sau hôm nay: mọi sản phẩm của set hiện là đặt trước (pre-order).">
                  <input name="releaseDate" type="date" className={fieldClass} />
                </Field>
              </>
            )}
          </>
        )}

        {isCard && (
          <>
            <Field label="Số thứ tự">
              <input
                name="number"
                required
                maxLength={30}
                defaultValue={product?.number}
                placeholder="238/191"
                autoComplete="off"
                className={fieldClass}
              />
            </Field>
            <Field label="Độ hiếm">
              <input
                name="rarity"
                required
                maxLength={50}
                defaultValue={product?.rarity}
                list={rarityListId}
                autoComplete="off"
                className={fieldClass}
              />
            </Field>
            <datalist id={rarityListId}>
              {options.rarities.map((rarity) => (
                <option key={rarity} value={rarity} />
              ))}
            </datalist>
            <Field label="Kiểu in">
              <select name="finish" defaultValue={product?.finish} className={fieldClass}>
                {CARD_FINISHES.map((finish) => (
                  <option key={finish} value={finish}>
                    {CARD_FINISH_LABELS[finish]}
                  </option>
                ))}
              </select>
            </Field>
          </>
        )}

        {hasSet && (
          <Field label="Ngôn ngữ">
            <select name="language" defaultValue={product?.language} className={fieldClass}>
              {CARD_LANGUAGES.map((language) => (
                <option key={language} value={language}>
                  {CARD_LANGUAGE_LABELS[language]}
                </option>
              ))}
            </select>
          </Field>
        )}
        {isCard && (
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
            <input type="checkbox" name="firstEdition" defaultChecked={product?.firstEdition} className="size-[18px] accent-ink" />
            1st Edition
          </label>
        )}
      </Section>

      {category === "graded" && (
        <Section title="Chấm điểm">
          <Field label="Hãng chấm">
            <select name="gradeCompany" defaultValue={product?.grade?.company} className={fieldClass}>
              {GRADING_COMPANIES.map((company) => (
                <option key={company}>{company}</option>
              ))}
            </select>
          </Field>
          <Field label="Điểm">
            <input
              name="gradeScore"
              required
              inputMode="decimal"
              defaultValue={product?.grade?.score}
              placeholder="10 hoặc 9.5"
              autoComplete="off"
              className={fieldClass}
            />
          </Field>
          <Field label="Số chứng nhận">
            <input
              name="certNumber"
              required
              maxLength={30}
              defaultValue={product?.grade?.certNumber}
              autoComplete="off"
              className={fieldClass}
            />
          </Field>
        </Section>
      )}

      {!product && (
        <section aria-labelledby="new-listings-title" className="border-b border-rule py-5">
          <h2 id="new-listings-title" className="px-4 text-lg font-bold sm:px-6">
            Giá và số lượng nhập
          </h2>
          <p className="px-4 pt-1 pb-3 text-sm text-mute sm:px-6">
            {category === "single" && "Chỉ điền tình trạng shop có bán, để trống các dòng còn lại. "}
            {category === "graded" && "Mỗi số chứng nhận là một thẻ duy nhất nên số lượng là 1. "}
            Giá vốn không bắt buộc và khách không thấy.
          </p>
          {conditions.map((condition) => {
            const key = condition ?? "one";
            const label = condition ? ` ${condition}` : "";
            return (
              <div key={key} className="grid grid-cols-2 gap-3 px-4 py-2 sm:grid-cols-[10rem_repeat(3,minmax(0,1fr))] sm:items-end sm:px-6">
                <p className="text-sm max-sm:col-span-2 sm:pb-3">
                  {condition ? (
                    <>
                      <span className="font-mono font-semibold">{condition}</span>{" "}
                      <span className="text-xs text-mute">{CARD_CONDITION_LABELS[condition]}</span>
                    </>
                  ) : (
                    "Một lựa chọn"
                  )}
                </p>
                <input name={`price-${key}`} aria-label={`Giá bán${label}`} placeholder="Giá bán (đ)" inputMode="numeric" autoComplete="off" className={fieldClass} />
                <input name={`stock-${key}`} aria-label={`Số lượng${label}`} placeholder="Số lượng" inputMode="numeric" autoComplete="off" className={fieldClass} />
                <input name={`cost-${key}`} aria-label={`Giá vốn${label}`} placeholder="Giá vốn (đ)" inputMode="numeric" autoComplete="off" className={fieldClass} />
              </div>
            );
          })}
        </section>
      )}

      <div className="flex flex-col gap-3 px-4 py-5 sm:px-6">
        <FormNotice message={notice?.message ?? null} tone={notice?.tone} />
        <button type="submit" disabled={pending} className="btn-primary min-h-11 w-full sm:w-fit">
          {pending ? "Đang lưu…" : product ? "Lưu thông tin" : "Thêm sản phẩm"}
        </button>
      </div>
    </form>
  );
}
