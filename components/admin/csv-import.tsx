'use client'

import Papa from 'papaparse'
import { useState, useTransition } from 'react'
import { importListings } from '@/lib/actions/admin'
import { formatVND } from '@/lib/format'
import { importRowSchema, type ImportRow } from '@/lib/validators'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Table } from './ui'

const TEMPLATE = [
  'game,set_code,set_name,number,name,rarity,image_url,condition,language,finish,first_edition,price,stock,sku',
  'pokemon,SV08,Surging Sparks,238/191,Pikachu ex,Special Illustration Rare,,NM,EN,holo,,3450000,2,PKM-SV08-238-NM',
  'one-piece,OP09,Emperors in the New World,OP09-119,Monkey.D.Luffy,SEC,,NM,JP,normal,,1800000,1,',
].join('\n')

type Parsed = { line: number; row?: ImportRow; error?: string; raw: Record<string, string> }

export function CsvImport() {
  const [rows, setRows] = useState<Parsed[]>([])
  const [fileName, setFileName] = useState('')
  const [result, setResult] = useState<{ ok: boolean; message?: string } | null>(null)
  const [pending, start] = useTransition()

  const valid = rows.filter((r) => r.row)
  const invalid = rows.filter((r) => r.error)

  function onFile(file: File) {
    setFileName(file.name)
    setResult(null)
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: (h) => h.trim().toLowerCase(),
      complete: ({ data }) => {
        setRows(
          data.map((raw, i) => {
            const p = importRowSchema.safeParse(raw)
            return p.success
              ? { line: i + 2, row: p.data, raw }
              : {
                  line: i + 2,
                  error: p.error.issues.map((x) => `${x.path.join('.')}: ${x.message}`).join('; '),
                  raw,
                }
          }),
        )
      },
    })
  }

  function submit() {
    start(async () => {
      const res = await importListings(valid.map((r) => r.row))
      setResult(res)
      if (res?.ok) setRows([])
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 border border-ink bg-white p-4">
        <label className="inline-flex h-11 cursor-pointer items-center border border-ink px-4 text-sm font-semibold hover:bg-ink hover:text-white">
          Chọn file CSV
          <input
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
          />
        </label>
        <span className="text-sm text-muted">{fileName || 'Chưa chọn file'}</span>
        <a
          href={`data:text/csv;charset=utf-8,${encodeURIComponent('﻿' + TEMPLATE)}`}
          download="mau-nhap-the.csv"
          className="ml-auto text-sm underline"
        >
          Tải file mẫu
        </a>
      </div>

      {rows.length > 0 && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm">
              <b>{valid.length}</b> dòng hợp lệ ·{' '}
              <b className={invalid.length ? 'text-danger' : ''}>{invalid.length}</b> dòng lỗi
            </span>
            <Button onClick={submit} disabled={pending || valid.length === 0 || invalid.length > 0}>
              {pending ? 'Đang nhập…' : `Nhập ${valid.length} dòng`}
            </Button>
            {invalid.length > 0 && (
              <span className="text-xs text-danger">Sửa hết dòng lỗi trong file rồi chọn lại.</span>
            )}
          </div>
          {invalid.length > 0 && (
            <Alert tone="error">
              <ul className="space-y-1">
                {invalid.slice(0, 50).map((r) => (
                  <li key={r.line}>
                    Dòng {r.line}: {r.error}
                  </li>
                ))}
              </ul>
            </Alert>
          )}
          <Table>
            <thead>
              <tr>
                <th>Dòng</th>
                <th>Game</th>
                <th>Set</th>
                <th>Số</th>
                <th>Tên</th>
                <th>Phiên bản</th>
                <th className="text-right">Giá</th>
                <th className="text-right">Tồn</th>
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, 200).map((r) => (
                <tr key={r.line} className={r.error ? 'bg-danger/5' : ''}>
                  <td className="font-mono text-xs">{r.line}</td>
                  <td className="text-xs">{r.raw.game}</td>
                  <td className="font-mono text-xs">{r.raw.set_code}</td>
                  <td className="font-mono text-xs">{r.raw.number}</td>
                  <td>{r.raw.name}</td>
                  <td className="font-mono text-xs">
                    {r.row
                      ? [
                          r.row.condition,
                          r.row.language,
                          r.row.finish,
                          r.row.first_edition && '1st',
                        ]
                          .filter(Boolean)
                          .join(' · ')
                      : r.raw.condition}
                  </td>
                  <td className="text-right tabular-nums">
                    {r.row ? formatVND(r.row.price) : r.raw.price}
                  </td>
                  <td className="text-right font-mono">{r.raw.stock}</td>
                </tr>
              ))}
            </tbody>
          </Table>
          {rows.length > 200 && (
            <p className="text-xs text-muted">Chỉ hiển thị 200 dòng đầu để xem trước.</p>
          )}
        </>
      )}
      {result && <Alert tone={result.ok ? 'ok' : 'error'}>{result.message}</Alert>}
    </div>
  )
}
