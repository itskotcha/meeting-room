import { CheckCircle2, XCircle } from 'lucide-react';

/** แถบแจ้งผลการทำรายการ (สำเร็จ/ผิดพลาด) แทนการใช้ alert() */
export default function Notice({ notice, onClose }) {
  if (!notice) return null;
  const ok = notice.type === 'success';

  return (
    <div
      role={ok ? 'status' : 'alert'}
      className={`fixed bottom-4 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-2 rounded-xl border p-3 text-sm shadow-lg ${
        ok ? 'border-green-200 bg-green-50 text-green-800' : 'border-red-200 bg-red-50 text-red-700'
      }`}
    >
      {ok ? <CheckCircle2 size={18} className="mt-0.5 shrink-0" /> : <XCircle size={18} className="mt-0.5 shrink-0" />}
      <span className="flex-1">{notice.message}</span>
      <button type="button" onClick={onClose} className="text-xs opacity-60 hover:opacity-100">ปิด</button>
    </div>
  );
}
