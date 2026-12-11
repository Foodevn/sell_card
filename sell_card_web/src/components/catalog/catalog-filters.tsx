"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";

import { CloseIcon, FilterIcon } from "@/components/ui/icons";
import { GameDot } from "@/components/ui/game-dot";
import { CATALOG_PARAMS, SORT_LABELS, SORT_OPTIONS, type CatalogParam } from "@/constants/catalog";
import { isGameCode } from "@/constants/games";
import { useCatalogParams } from "@/hooks/use-catalog-params";
import { cx } from "@/lib/format";
import type { CatalogFacetsDto, FacetOptionDto } from "@/models/dto/card.dto";

// Bộ lọc trang danh mục (docs/spec.md, "Bộ lọc"): cột cố định bên trái trên máy tính,
// bảng trượt từ dưới lên trên điện thoại. Lọc áp dụng ngay khi tick, giữ trên URL để chia sẻ được.

const FILTER_PARAMS: CatalogParam[] = [
  CATALOG_PARAMS.type,
  CATALOG_PARAMS.game,
  CATALOG_PARAMS.set,
  CATALOG_PARAMS.condition,
  CATALOG_PARAMS.rarity,
  CATALOG_PARAMS.language,
  CATALOG_PARAMS.minPrice,
  CATALOG_PARAMS.maxPrice,
];

/** Nhóm dài hơn số này thì thu gọn, có nút "Xem thêm". */
const COLLAPSE_AFTER = 6;

function CheckboxGroup({
  legend,
  hint,
  name,
  options,
  catalog,
  renderLabel,
}: {
  legend: string;
  /** Ghi chú nhỏ dưới tiêu đề nhóm. */
  hint?: string;
  name: CatalogParam;
  options: FacetOptionDto[];
  catalog: ReturnType<typeof useCatalogParams>;
  renderLabel?: (option: FacetOptionDto) => ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  if (options.length === 0) return null;

  // Khi thu gọn vẫn luôn hiện các ô đang tick.
  const collapsible = options.length > COLLAPSE_AFTER + 1;
  const shown =
    expanded || !collapsible
      ? options
      : options.filter((option, index) => index < COLLAPSE_AFTER || catalog.has(name, option.value));
  const hiddenCount = options.length - shown.length;

  return (
    <fieldset className="flex flex-col border-b border-rule/70 px-4 py-4">
      <legend className="float-left mb-1.5 w-full text-sm font-semibold">
        {legend}
        {hint && <span className="block text-xs font-normal text-mute">{hint}</span>}
      </legend>
      {shown.map((option) => (
        <label
          key={option.value}
          className="-mx-2 flex min-h-10 cursor-pointer items-center gap-3 px-2 text-sm hover:bg-cell"
        >
          <input
            type="checkbox"
            checked={catalog.has(name, option.value)}
            onChange={() => catalog.toggle(name, option.value)}
            className="size-[18px] flex-none accent-ink"
          />
          <span className="flex min-w-0 flex-1 items-center gap-2">
            {renderLabel ? renderLabel(option) : <span className="truncate">{option.label}</span>}
          </span>
          <span className="tabular font-mono text-xs text-mute">{option.count}</span>
        </label>
      ))}
      {collapsible && (hiddenCount > 0 || expanded) && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
          className="-mx-2 mt-1 flex min-h-10 items-center px-2 text-left font-mono text-xs underline underline-offset-2 hover:bg-cell"
        >
          {expanded ? "Thu gọn" : `Xem thêm ${hiddenCount}`}
        </button>
      )}
    </fieldset>
  );
}

function PriceRange({ catalog }: { catalog: ReturnType<typeof useCatalogParams> }) {
  const id = useId();
  const min = catalog.params.get(CATALOG_PARAMS.minPrice) ?? "";
  const max = catalog.params.get(CATALOG_PARAMS.maxPrice) ?? "";

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const clean = (value: FormDataEntryValue | null) => String(value ?? "").replace(/\D/g, "") || null;
    catalog.setMany({ [CATALOG_PARAMS.minPrice]: clean(data.get("min")), [CATALOG_PARAMS.maxPrice]: clean(data.get("max")) });
  }

  return (
    <form key={`${min}-${max}`} onSubmit={onSubmit} className="flex flex-col gap-2 px-4 py-4">
      <p className="text-sm font-semibold">Khoảng giá (đ)</p>
      <div className="grid grid-cols-2 gap-2">
        <label htmlFor={`${id}-min`} className="sr-only">
          Giá từ
        </label>
        <input
          id={`${id}-min`}
          name="min"
          autoComplete="off"
          inputMode="numeric"
          defaultValue={min}
          placeholder="Từ"
          className="tabular min-h-11 w-full border border-rule bg-cell px-3 font-mono text-base"
        />
        <label htmlFor={`${id}-max`} className="sr-only">
          Giá đến
        </label>
        <input
          id={`${id}-max`}
          name="max"
          autoComplete="off"
          inputMode="numeric"
          defaultValue={max}
          placeholder="Đến"
          className="tabular min-h-11 w-full border border-rule bg-cell px-3 font-mono text-base"
        />
      </div>
      <button type="submit" className="btn-secondary min-h-11">
        Áp dụng giá
      </button>
    </form>
  );
}

function FilterFields({ facets }: { facets: CatalogFacetsDto }) {
  const catalog = useCatalogParams();

  // Đang lọc game thì chỉ hiện set của các game đó (vẫn giữ set đã tick).
  const selectedGames = catalog.params.getAll(CATALOG_PARAMS.game);
  const sets =
    selectedGames.length === 0
      ? facets.sets
      : facets.sets.filter(
          (option) =>
            (option.game && selectedGames.includes(option.game)) || catalog.has(CATALOG_PARAMS.set, option.value),
        );

  return (
    <div className={cx("transition-opacity", catalog.isPending && "opacity-70")}>
      <CheckboxGroup legend="Loại sản phẩm" name={CATALOG_PARAMS.type} options={facets.types} catalog={catalog} />
      <CheckboxGroup
        legend="Game"
        name={CATALOG_PARAMS.game}
        options={facets.games}
        catalog={catalog}
        renderLabel={(option) => (
          <>
            <GameDot game={isGameCode(option.value) ? option.value : null} />
            <span className="truncate">{option.label}</span>
          </>
        )}
      />
      <CheckboxGroup legend="Tình trạng" name={CATALOG_PARAMS.condition} options={facets.conditions} catalog={catalog} />
      <CheckboxGroup
        legend="Set"
        hint={selectedGames.length > 0 ? "Theo game đang lọc" : undefined}
        name={CATALOG_PARAMS.set}
        options={sets}
        catalog={catalog}
        renderLabel={(option) => (
          <>
            <GameDot game={option.game ?? null} />
            <span className="truncate">{option.label}</span>
          </>
        )}
      />
      <CheckboxGroup legend="Độ hiếm" name={CATALOG_PARAMS.rarity} options={facets.rarities} catalog={catalog} />
      <CheckboxGroup legend="Ngôn ngữ" name={CATALOG_PARAMS.language} options={facets.languages} catalog={catalog} />
      <PriceRange catalog={catalog} />
    </div>
  );
}

/** Cột lọc bên trái, chỉ hiện từ màn hình lg. */
export function CatalogSidebar({ facets }: { facets: CatalogFacetsDto }) {
  return (
    <aside
      aria-label="Bộ lọc"
      className="sticky top-[var(--header-h)] hidden max-h-[calc(100dvh-var(--header-h))] self-start overflow-y-auto border-r border-rule lg:block"
    >
      <FilterFields facets={facets} />
    </aside>
  );
}

/** Thanh công cụ trên lưới: nút mở bộ lọc (điện thoại) + sắp xếp. */
export function CatalogToolbar({ facets, resultCount }: { facets: CatalogFacetsDto; resultCount: number }) {
  const catalog = useCatalogParams();
  const sheetRef = useRef<HTMLDialogElement>(null);
  const sortId = useId();
  const activeCount = FILTER_PARAMS.reduce((sum, name) => sum + catalog.params.getAll(name).length, 0);

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => sheetRef.current?.showModal()}
        className="btn-secondary min-h-11 px-3 lg:hidden"
      >
        <FilterIcon />
        Lọc{activeCount > 0 && <span className="bg-ink px-1.5 text-xs text-white">{activeCount}</span>}
      </button>

      <label htmlFor={sortId} className="sr-only">
        Sắp xếp
      </label>
      <select
        id={sortId}
        value={catalog.params.get(CATALOG_PARAMS.sort) ?? "featured"}
        onChange={(event) =>
          catalog.set(CATALOG_PARAMS.sort, event.target.value === "featured" ? null : event.target.value)
        }
        className="min-h-11 border border-rule bg-cell px-3 font-mono text-sm text-ink"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {SORT_LABELS[option]}
          </option>
        ))}
      </select>

      <dialog
        ref={sheetRef}
        aria-label="Bộ lọc"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="sheet mt-auto mb-0 h-fit max-h-[85dvh] w-full max-w-full overscroll-contain border-t-2 border-ink bg-ground p-0 backdrop:bg-black/50 lg:hidden"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-rule bg-ground px-4 py-2">
          <p className="font-semibold">Bộ lọc</p>
          <button
            type="button"
            onClick={() => sheetRef.current?.close()}
            aria-label="Đóng bộ lọc"
            className="grid size-11 place-items-center hover:bg-cell"
          >
            <CloseIcon />
          </button>
        </div>
        <FilterFields facets={facets} />
        <div className="sticky bottom-0 border-t border-rule bg-ground p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button type="button" onClick={() => sheetRef.current?.close()} className="btn-primary w-full">
            Xem {resultCount} kết quả
          </button>
        </div>
      </dialog>
    </div>
  );
}
