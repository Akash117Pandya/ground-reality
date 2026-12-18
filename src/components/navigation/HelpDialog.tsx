import { Link } from 'react-router-dom'
import { Modal } from '@/components/common/Modal'
import { Button } from '@/components/common/Button'

const shortcuts = [
  { keys: 'Ctrl / ⌘ + K', action: 'Open global search' },
  { keys: '↑ / ↓', action: 'Move through search results' },
  { keys: 'Enter', action: 'Open the selected module' },
  { keys: 'Esc', action: 'Close search, menus or dialogs' },
]

export function HelpDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Help and shortcuts"
      description="Foundation stage guidance for Ground Reality"
    >
      <div className="space-y-4">
        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.05em] text-ink-muted">
            Keyboard shortcuts
          </h3>
          <ul className="divide-y divide-line rounded-md border border-line">
            {shortcuts.map((item) => (
              <li key={item.keys} className="flex items-center justify-between gap-3 px-3 py-2">
                <span className="text-sm text-ink">{item.action}</span>
                <kbd className="rounded border border-line bg-[#F8FAFC] px-1.5 py-0.5 text-2xs font-medium text-ink-muted">
                  {item.keys}
                </kbd>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-md border border-[#FDE68A] bg-[#FDF8EE] p-3">
          <h3 className="text-xs font-semibold text-[#A97220]">About this environment</h3>
          <p className="mt-1 text-xs leading-5 text-[#8A6420]">
            All data is synthetic and clearly labelled. AI insights come from a simulated model, not
            from a live agent. No real constituency, citizen or news record is shown.
          </p>
        </section>

        <div className="flex justify-end gap-2">
          <Link to="/admin/settings">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Open settings
            </Button>
          </Link>
          <Button size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  )
}
