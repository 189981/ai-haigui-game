export type TStoryRevealProps = {
  open: boolean
  title: string
  bottom: string
  onClose: () => void
}

export function StoryReveal({ open, title, bottom, onClose }: TStoryRevealProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-black/70"
        role="presentation"
        onClick={onClose}
      />
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="w-full max-w-2xl rounded-lg shadow-lg bg-slate-900 ring-1 ring-amber-400/30 overflow-hidden">
          <div className="p-4 border-b border-slate-700/60">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-amber-400 tracking-widest">
                  真相揭晓
                </div>
                <h3 className="mt-1 text-slate-100 font-semibold">{title}</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-3 py-1.5 text-sm bg-slate-800 text-slate-100 ring-1 ring-slate-700/60 hover:ring-amber-400/60 transition"
              >
                关闭
              </button>
            </div>
          </div>
          <div className="p-4">
            <p className="whitespace-pre-wrap text-slate-200 leading-relaxed">
              {bottom}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

